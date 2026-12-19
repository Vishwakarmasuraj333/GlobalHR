import { Resend } from "resend";
import { escapeHtml } from "@/lib/security/sanitize";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  delivered: boolean;
  provider: "resend" | "log";
  id?: string;
}

const resendApiKey = process.env.RESEND_API_KEY;
const resendClient = resendApiKey ? new Resend(resendApiKey) : null;

const FROM_ADDRESS = process.env.EMAIL_FROM ?? "Global HR <no-reply@globalhr.local>";
export const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL ?? "admin@globalhr.local";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export async function sendEmail(input: SendEmailInput): Promise<EmailSendResult> {
  const safeSubject = input.subject.replace(/[\r\n]+/g, " ").trim();
  if (resendClient) {
    try {
      const result = await resendClient.emails.send({
        from: FROM_ADDRESS,
        to: input.to,
        subject: safeSubject,
        html: input.html,
        text: input.text,
      });
      return {
        delivered: !result.error,
        provider: "resend",
        id: result.data?.id,
      };
    } catch (error) {
      console.error("[email] Resend delivery failed:", error);
      return { delivered: false, provider: "resend" };
    }
  }

  // Transparent development fallback when RESEND_API_KEY is not configured.
  console.info(
    JSON.stringify({
      event: "EMAIL_LOGGED_NO_PROVIDER",
      to: input.to,
      subject: safeSubject,
      preview: input.text.slice(0, 180),
      timestamp: new Date().toISOString(),
    })
  );
  return { delivered: false, provider: "log" };
}

function wrapBrandTemplate(title: string, bodyHtml: string): string {
  return `
  <div style="font-family: 'Open Sans', Arial, sans-serif; background:#f8fafc; padding:32px 16px; color:#292e32;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:8px; overflow:hidden; border:1px solid #e2e8f0;">
      <div style="background:#045089; padding:20px 28px; color:#ffffff;">
        <h1 style="margin:0; font-size:20px; letter-spacing:0.3px;">Global HR</h1>
        <p style="margin:4px 0 0; font-size:12px; color:#bfe7f9;">Progress Starts Inside.</p>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 16px; color:#045089; font-size:18px;">${escapeHtml(title)}</h2>
        ${bodyHtml}
      </div>
      <div style="background:#292e32; color:#cbd5e1; padding:16px 28px; font-size:12px;">
        © ${new Date().getFullYear()} Global HR · <a href="${APP_URL}" style="color:#23a7df; text-decoration:none;">${APP_URL}</a>
      </div>
    </div>
  </div>`;
}

export async function sendTrialWelcomeEmail(params: {
  name: string;
  email: string;
  companyName: string;
  expiresAt: Date;
  verificationToken?: string;
}): Promise<EmailSendResult> {
  const verifyUrl = params.verificationToken
    ? `${APP_URL}/verify-email?token=${encodeURIComponent(params.verificationToken)}`
    : null;
  const expiryStr = params.expiresAt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = wrapBrandTemplate(
    "Welcome to your 14-day Global HR free trial!",
    `
      <p>Hi ${escapeHtml(params.name)},</p>
      <p>Thank you for starting a free trial for <strong>${escapeHtml(params.companyName)}</strong>. Your workspace is provisioned and active until <strong>${escapeHtml(expiryStr)}</strong>.</p>
      ${
        verifyUrl
          ? `<p style="margin:24px 0;">
              <a href="${verifyUrl}" style="background:#f59e0b; color:#ffffff; padding:12px 24px; border-radius:999px; text-decoration:none; font-weight:600; display:inline-block;">Verify Email & Set Password</a>
            </p>`
          : `<p style="margin:24px 0;">
              <a href="${APP_URL}/login" style="background:#045089; color:#ffffff; padding:12px 24px; border-radius:999px; text-decoration:none; font-weight:600; display:inline-block;">Sign in to Global HR</a>
            </p>`
      }
      <p style="font-size:13px; color:#64748b;">No credit card required. If you have any questions, reply to this email or visit our contact page.</p>
    `
  );

  return sendEmail({
    to: params.email,
    subject: `Your Global HR 14-day free trial is ready (${params.companyName})`,
    html,
    text: `Hi ${params.name}, your Global HR free trial for ${params.companyName} is active until ${expiryStr}.${verifyUrl ? ` Verify email: ${verifyUrl}` : ""}`,
  });
}

export async function sendAdminTrialNotification(params: {
  name: string;
  email: string;
  companyName: string;
  sourceForm: string;
}): Promise<EmailSendResult> {
  return sendEmail({
    to: ADMIN_EMAIL,
    subject: `[New Trial] ${params.companyName} — ${params.name}`,
    html: wrapBrandTemplate(
      "New 14-Day Free Trial Registration",
      `
        <p><strong>Name:</strong> ${escapeHtml(params.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(params.email)}</p>
        <p><strong>Company:</strong> ${escapeHtml(params.companyName)}</p>
        <p><strong>Form Source:</strong> ${escapeHtml(params.sourceForm)}</p>
      `
    ),
    text: `New trial: ${params.name} (${params.email}) from ${params.companyName} via ${params.sourceForm}.`,
  });
}

export async function sendContactNotification(params: {
  fullName: string;
  email: string;
  company?: string | null;
  subject: string;
  message: string;
}): Promise<EmailSendResult> {
  return sendEmail({
    to: ADMIN_EMAIL,
    subject: `[Contact] ${params.subject}`,
    html: wrapBrandTemplate(
      "New Contact Enquiry",
      `
        <p><strong>From:</strong> ${escapeHtml(params.fullName)} (${escapeHtml(params.email)})</p>
        ${params.company ? `<p><strong>Company:</strong> ${escapeHtml(params.company)}</p>` : ""}
        <p><strong>Subject:</strong> ${escapeHtml(params.subject)}</p>
        <hr style="border:none; border-top:1px solid #e2e8f0; margin:16px 0;" />
        <p style="white-space:pre-line;">${escapeHtml(params.message)}</p>
      `
    ),
    text: `Contact from ${params.fullName} (${params.email}): ${params.subject}\n\n${params.message}`,
  });
}

export async function sendPasswordResetEmail(params: {
  name: string;
  email: string;
  resetToken: string;
}): Promise<EmailSendResult> {
  const resetUrl = `${APP_URL}/reset-password?token=${encodeURIComponent(params.resetToken)}`;
  return sendEmail({
    to: params.email,
    subject: "Reset your Global HR password",
    html: wrapBrandTemplate(
      "Password Reset Request",
      `
        <p>Hi ${escapeHtml(params.name)},</p>
        <p>We received a request to reset your Global HR password. This link expires in 1 hour.</p>
        <p style="margin:24px 0;">
          <a href="${resetUrl}" style="background:#045089; color:#ffffff; padding:12px 24px; border-radius:999px; text-decoration:none; font-weight:600; display:inline-block;">Reset Password</a>
        </p>
        <p style="font-size:13px; color:#64748b;">If you did not request this, you can safely ignore this email.</p>
      `
    ),
    text: `Hi ${params.name}, reset your Global HR password using: ${resetUrl}`,
  });
}

export async function sendVerificationEmail(params: {
  name: string;
  email: string;
  token: string;
}): Promise<EmailSendResult> {
  const verifyUrl = `${APP_URL}/verify-email?token=${encodeURIComponent(params.token)}`;
  return sendEmail({
    to: params.email,
    subject: "Verify your Global HR email address",
    html: wrapBrandTemplate(
      "Confirm Your Email",
      `
        <p>Hi ${escapeHtml(params.name)},</p>
        <p>Please verify your email address to activate your Global HR account.</p>
        <p style="margin:24px 0;">
          <a href="${verifyUrl}" style="background:#23a7df; color:#ffffff; padding:12px 24px; border-radius:999px; text-decoration:none; font-weight:600; display:inline-block;">Verify Email Address</a>
        </p>
      `
    ),
    text: `Hi ${params.name}, verify your email address: ${verifyUrl}`,
  });
}
