import crypto from "node:crypto";
import {
  OrganizationStatus,
  RegistrationStatus,
  RegistrationType,
  RoleSlug,
  SubscriptionStatus,
  TrialStatus,
  UserStatus,
} from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/security/password";
import { generateOpaqueToken, hashToken } from "@/lib/security/tokens";
import { normalizeEmail, sanitizeText } from "@/lib/security/sanitize";
import { slugify } from "@/lib/utils";
import {
  sendAdminTrialNotification,
  sendTrialWelcomeEmail,
} from "@/lib/email/mailer";
import { recordAuditLog } from "@/services/audit.service";

export class ServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 400, code = "BAD_REQUEST") {
    super(message);
    this.name = "ServiceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export async function generateUniqueOrgSlug(companyName: string): Promise<string> {
  const base = slugify(companyName) || "organization";
  const existing = await prisma.organization.findUnique({ where: { slug: base } });
  if (!existing) return base;
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base}-${suffix}`;
}

export async function createFreeTrialRegistration(input: {
  name: string;
  email: string;
  companyName: string;
  sourceForm: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const cleanName = sanitizeText(input.name);
  const cleanEmail = normalizeEmail(input.email);
  const cleanCompany = sanitizeText(input.companyName);
  const durationDays = Number(process.env.TRIAL_DURATION_DAYS ?? 14);
  const safeDuration =
    Number.isFinite(durationDays) && durationDays >= 1 && durationDays <= 90
      ? durationDays
      : 14;

  // Duplicate check on both Trial and existing User records
  const existingTrial = await prisma.trial.findUnique({
    where: { contactEmail: cleanEmail },
  });
  if (existingTrial) {
    throw new ServiceError(
      "A free trial has already been registered with this email address. Please sign in or contact our team.",
      409,
      "DUPLICATE_TRIAL"
    );
  }

  const trialPlan =
    (await prisma.plan.findUnique({ where: { slug: "free-trial" } })) ??
    (await prisma.plan.findFirst({ where: { isTrialPlan: true, isActive: true } }));

  if (!trialPlan) {
    throw new ServiceError(
      "Trial plan configuration is currently unavailable. Please contact support.",
      500,
      "PLAN_MISSING"
    );
  }

  const hrRole = await prisma.role.findUnique({ where: { slug: RoleSlug.HR_MANAGER } });
  if (!hrRole) {
    throw new ServiceError(
      "Role configuration is missing. Please run database seeding.",
      500,
      "ROLE_MISSING"
    );
  }

  const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
  const orgSlug = await generateUniqueOrgSlug(cleanCompany);
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + safeDuration * 24 * 60 * 60 * 1000);

  // Random unusable initial password for quick trial leads; user sets real password via verification link
  const tempPasswordHash = existingUser
    ? existingUser.passwordHash
    : await hashPassword(generateOpaqueToken(24));

  const rawVerifyToken = generateOpaqueToken(32);
  const verifyTokenHash = hashToken(rawVerifyToken);
  const tokenExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  const result = await prisma.$transaction(async (tx) => {
    const organization = await tx.organization.create({
      data: {
        name: cleanCompany,
        slug: orgSlug,
        status: OrganizationStatus.TRIAL,
      },
    });

    const user =
      existingUser ??
      (await tx.user.create({
        data: {
          email: cleanEmail,
          name: cleanName,
          passwordHash: tempPasswordHash,
          status: UserStatus.PENDING_VERIFICATION,
          roleId: hrRole.id,
        },
      }));

    await tx.organizationMember.create({
      data: {
        organizationId: organization.id,
        userId: user.id,
        memberRole: RoleSlug.HR_MANAGER,
        isPrimary: true,
      },
    });

    const trial = await tx.trial.create({
      data: {
        organizationId: organization.id,
        planId: trialPlan.id,
        contactName: cleanName,
        contactEmail: cleanEmail,
        companyName: cleanCompany,
        sourceForm: input.sourceForm,
        status: TrialStatus.ACTIVE,
        startedAt,
        expiresAt,
      },
    });

    await tx.subscription.create({
      data: {
        organizationId: organization.id,
        planId: trialPlan.id,
        status: SubscriptionStatus.TRIALING,
        currentPeriodStart: startedAt,
        currentPeriodEnd: expiresAt,
      },
    });

    const registration = await tx.registration.create({
      data: {
        type: RegistrationType.TRIAL,
        status: RegistrationStatus.APPROVED,
        name: cleanName,
        email: cleanEmail,
        companyName: cleanCompany,
        sourceForm: input.sourceForm,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ? input.userAgent.slice(0, 500) : null,
        userId: user.id,
        organizationId: organization.id,
        metadata: {
          trialDurationDays: safeDuration,
          expiresAt: expiresAt.toISOString(),
        },
      },
    });

    if (!existingUser) {
      await tx.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash: verifyTokenHash,
          expiresAt: tokenExpiresAt,
        },
      });
    }

    return { organization, user, trial, registration };
  });

  await recordAuditLog({
    actorId: result.user.id,
    action: "TRIAL_REGISTERED",
    entityType: "Trial",
    entityId: result.trial.id,
    details: {
      email: cleanEmail,
      companyName: cleanCompany,
      sourceForm: input.sourceForm,
      expiresAt: expiresAt.toISOString(),
    },
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  // Fire-and-log transactional emails (gracefully works without RESEND_API_KEY in dev)
  const [welcomeEmail] = await Promise.all([
    sendTrialWelcomeEmail({
      name: cleanName,
      email: cleanEmail,
      companyName: cleanCompany,
      expiresAt,
      verificationToken: existingUser ? undefined : rawVerifyToken,
    }),
    sendAdminTrialNotification({
      name: cleanName,
      email: cleanEmail,
      companyName: cleanCompany,
      sourceForm: input.sourceForm,
    }),
  ]);

  return {
    trialId: result.trial.id,
    organizationId: result.organization.id,
    organizationSlug: result.organization.slug,
    registrationId: result.registration.id,
    startedAt: result.trial.startedAt.toISOString(),
    expiresAt: result.trial.expiresAt.toISOString(),
    trialDurationDays: safeDuration,
    emailDispatched: welcomeEmail.delivered,
  };
}
