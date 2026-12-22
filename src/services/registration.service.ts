import {
  ApplicationStatus,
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
import {
  generateOpaqueToken,
  generatePartnerCode,
  hashToken,
} from "@/lib/security/tokens";
import { normalizeEmail, sanitizeText } from "@/lib/security/sanitize";
import { sendVerificationEmail } from "@/lib/email/mailer";
import {
  ServiceError,
  generateUniqueOrgSlug,
} from "@/services/trial.service";
import { recordAuditLog } from "@/services/audit.service";

interface BaseAccountInput {
  name: string;
  email: string;
  companyName: string;
  password: string;
  jobTitle?: string;
  phone?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function registerStandardAccount(
  input: BaseAccountInput & {
    type: "STANDARD" | "VENDOR" | "SUPPORT" | "PARTNER";
    vendor?: { category: string; description: string; website?: string };
    support?: { specialty: string; experience: string };
    partner?: { region: string; website?: string; notes?: string };
  }
) {
  const email = normalizeEmail(input.email);
  const name = sanitizeText(input.name);
  const companyName = sanitizeText(input.companyName);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ServiceError(
      "An account with this email address already exists. Please sign in instead.",
      409,
      "EMAIL_EXISTS"
    );
  }

  const roleSlugMap: Record<typeof input.type, RoleSlug> = {
    STANDARD: RoleSlug.HR_MANAGER,
    VENDOR: RoleSlug.VENDOR,
    SUPPORT: RoleSlug.SUPPORT,
    PARTNER: RoleSlug.PARTNER,
  };

  const role = await prisma.role.findUnique({
    where: { slug: roleSlugMap[input.type] },
  });
  if (!role) {
    throw new ServiceError("Configured role not found.", 500, "ROLE_MISSING");
  }

  const passwordHash = await hashPassword(input.password);
  const rawVerifyToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawVerifyToken);
  const tokenExpiry = new Date(Date.now() + 72 * 60 * 60 * 1000);
  const orgSlug = await generateUniqueOrgSlug(companyName);
  const trialPlan = await prisma.plan.findUnique({ where: { slug: "free-trial" } });
  const rawDuration = Number(process.env.TRIAL_DURATION_DAYS ?? 14);
  const durationDays =
    Number.isFinite(rawDuration) && rawDuration > 0 && rawDuration <= 90
      ? Math.floor(rawDuration)
      : 14;
  const trialStartedAt = new Date();
  const trialExpiresAt = new Date(trialStartedAt.getTime() + durationDays * 86400000);

  if (input.type === "STANDARD" && !trialPlan) {
    throw new ServiceError(
      "Trial plan configuration is unavailable right now. Please contact support.",
      500,
      "TRIAL_PLAN_MISSING"
    );
  }

  let result;
  try {
    result = await prisma.$transaction(async (tx) => {
      if (input.type === "STANDARD") {
        const existingTrial = await tx.trial.findUnique({
          where: { contactEmail: email },
        });
        if (existingTrial) {
          throw new ServiceError(
            "A free trial has already been used for this email address. Please sign in or contact sales.",
            409,
            "TRIAL_EXISTS"
          );
        }
      }

      const normalizedPhone = input.phone
        ? sanitizeText(input.phone).replace(/[^\d+]/g, "") || null
        : null;

      const user = await tx.user.create({
        data: {
          email,
          name,
          passwordHash,
          jobTitle: input.jobTitle ? sanitizeText(input.jobTitle) : null,
          phone: normalizedPhone,
          status: UserStatus.ACTIVE,
          roleId: role.id,
        },
      });

      const organization = await tx.organization.create({
        data: {
          name: companyName,
          slug: orgSlug,
          status:
            input.type === "STANDARD"
              ? OrganizationStatus.TRIAL
              : OrganizationStatus.ACTIVE,
        },
      });

      await tx.organizationMember.create({
        data: {
          organizationId: organization.id,
          userId: user.id,
          memberRole: role.slug,
          isPrimary: true,
        },
      });

      let trialInfo: {
        id: string;
        startedAt: Date;
        expiresAt: Date;
        durationDays: number;
      } | null = null;

      if (input.type === "STANDARD" && trialPlan) {
        const trial = await tx.trial.create({
          data: {
            organizationId: organization.id,
            planId: trialPlan.id,
            contactName: name,
            contactEmail: email,
            companyName,
            sourceForm: "register_page",
            status: TrialStatus.ACTIVE,
            startedAt: trialStartedAt,
            expiresAt: trialExpiresAt,
          },
        });
        await tx.subscription.create({
          data: {
            organizationId: organization.id,
            planId: trialPlan.id,
            status: SubscriptionStatus.TRIALING,
            currentPeriodStart: trialStartedAt,
            currentPeriodEnd: trialExpiresAt,
          },
        });
        trialInfo = {
          id: trial.id,
          startedAt: trial.startedAt,
          expiresAt: trial.expiresAt,
          durationDays,
        };
      }

      if (input.type === "VENDOR" && input.vendor) {
        await tx.vendor.create({
          data: {
            userId: user.id,
            companyName,
            category: sanitizeText(input.vendor.category),
            description: sanitizeText(input.vendor.description),
            website: input.vendor.website || null,
            contactPhone: normalizedPhone,
            status: ApplicationStatus.PENDING,
          },
        });
      }

      if (input.type === "SUPPORT" && input.support) {
        await tx.supportAccount.create({
          data: {
            userId: user.id,
            companyName,
            specialty: sanitizeText(input.support.specialty),
            experience: sanitizeText(input.support.experience),
            contactPhone: normalizedPhone,
            status: ApplicationStatus.PENDING,
          },
        });
      }

      let partnerCode: string | null = null;
      if (input.type === "PARTNER" && input.partner) {
        partnerCode = generatePartnerCode(companyName);
        await tx.partner.create({
          data: {
            userId: user.id,
            companyName,
            partnerCode,
            region: sanitizeText(input.partner.region),
            website: input.partner.website || null,
            notes: input.partner.notes ? sanitizeText(input.partner.notes) : null,
            contactPhone: normalizedPhone,
            status: ApplicationStatus.PENDING,
          },
        });
      }

      const registrationTypeMap: Record<typeof input.type, RegistrationType> = {
        STANDARD: RegistrationType.STANDARD,
        VENDOR: RegistrationType.VENDOR,
        SUPPORT: RegistrationType.SUPPORT,
        PARTNER: RegistrationType.PARTNER,
      };

      const registration = await tx.registration.create({
        data: {
          type: registrationTypeMap[input.type],
          status:
            input.type === "STANDARD"
              ? RegistrationStatus.APPROVED
              : RegistrationStatus.PENDING,
          name,
          email,
          companyName,
          sourceForm: `register_${input.type.toLowerCase()}`,
          ipAddress: input.ipAddress ?? null,
          userAgent: input.userAgent ? input.userAgent.slice(0, 500) : null,
          userId: user.id,
          organizationId: organization.id,
          metadata: partnerCode ? { partnerCode } : undefined,
        },
      });

      await tx.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: tokenExpiry,
        },
      });

      return {
        user,
        organization,
        registration,
        roleSlug: role.slug,
        partnerCode,
        trial: trialInfo,
      };
    });
  } catch (err) {
    if (err instanceof ServiceError) throw err;
    const prismaCode = (err as { code?: string })?.code;
    if (prismaCode === "P2002") {
      throw new ServiceError(
        "An account or trial with this email address already exists. Please sign in instead.",
        409,
        "DUPLICATE_ACCOUNT"
      );
    }
    throw err;
  }

  await recordAuditLog({
    actorId: result.user.id,
    action: `${input.type}_REGISTERED`,
    entityType: "User",
    entityId: result.user.id,
    details: { email, companyName, type: input.type },
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  await sendVerificationEmail({
    name,
    email,
    token: rawVerifyToken,
  });

  return result;
}
