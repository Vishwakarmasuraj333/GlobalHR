import { z } from "zod";
import {
  findPasswordWeakness,
  isValidInternationalPhone,
} from "@/lib/security/password-policy";

const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password cannot exceed 128 characters.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.")
  .superRefine((val, ctx) => {
    const weakness = findPasswordWeakness(val);
    if (weakness) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: weakness,
      });
    }
  });

export const trialRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(150, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid work email address.")
    .max(255, "Email address is too long."),
  companyName: z
    .string()
    .trim()
    .min(2, "Please enter your company name.")
    .max(180, "Company name is too long."),
  sourceForm: z
    .enum(["hero", "cta_section", "footer", "register_page"])
    .optional()
    .default("hero"),
  website: z.string().optional(), // Honeypot field — must stay empty
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(150),
  email: z.string().trim().email("Valid email address is required.").max(255),
  companyName: z.string().trim().min(2, "Company name is required.").max(180),
  password: strongPasswordSchema,
  jobTitle: z.string().trim().max(120).optional(),
  phone: z
    .string()
    .trim()
    .max(40, "Phone number is too long.")
    .refine((val) => !val || isValidInternationalPhone(val), {
      message: "Please enter a valid international phone number (7–15 digits).",
    })
    .optional(),
  website: z.string().optional(), // Honeypot
});

export const vendorRegistrationSchema = registerSchema.extend({
  businessWebsite: z.string().trim().url("Enter a valid URL (https://...)").or(z.literal("")).optional(),
  category: z.string().trim().min(2, "Please select or enter a vendor category.").max(100),
  description: z.string().trim().min(10, "Please briefly describe your offering.").max(1000),
});

export const supportRegistrationSchema = registerSchema.extend({
  specialty: z.string().trim().min(2, "Please specify your HR/technical specialty.").max(120),
  experience: z.string().trim().min(10, "Please summarize your experience.").max(1000),
});

export const partnerRegistrationSchema = registerSchema.extend({
  region: z.string().trim().min(2, "Please specify your target region.").max(100),
  businessWebsite: z.string().trim().url("Enter a valid URL (https://...)").or(z.literal("")).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(150),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  phone: z
    .string()
    .trim()
    .max(40, "Contact number is too long.")
    .regex(/^[+0-9()\s.-]*$/, "Please enter a valid contact number.")
    .optional(),
  companyWebsite: z
    .string()
    .trim()
    .max(255, "Website URL is too long.")
    .refine(
      (val) => {
        if (!val) return true;
        const candidate = /^https?:\/\//i.test(val) ? val : `https://${val}`;
        try {
          const parsed = new URL(candidate);
          return parsed.hostname.includes(".");
        } catch {
          return false;
        }
      },
      { message: "Please enter a valid website URL (e.g. https://company.com)." }
    )
    .optional(),
  company: z.string().trim().max(180).optional(),
  subject: z.string().trim().min(3, "Please enter a subject.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(4000, "Message cannot exceed 4,000 characters."),
  website: z.string().optional(), // Honeypot — must stay empty
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Reset token is missing or invalid."),
  password: strongPasswordSchema,
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, "Verification token is missing or invalid."),
});

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  jobTitle: z.string().trim().max(120).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
  status: z.enum(["ACTIVE", "PENDING_VERIFICATION", "SUSPENDED", "DEACTIVATED"]).optional(),
  roleSlug: z
    .enum(["SUPER_ADMIN", "ADMIN", "HR_MANAGER", "EMPLOYEE", "VENDOR", "SUPPORT", "PARTNER"])
    .optional(),
});

export const adminUpdateStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "ACTIVE", "SUSPENDED", "REJECTED"]),
});

export const adminUpdateTrialSchema = z.object({
  status: z.enum(["ACTIVE", "CONVERTED", "EXPIRED", "CANCELLED"]).optional(),
  extendDays: z.number().int().min(1).max(365).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const adminUpdateContactSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "ARCHIVED"]).optional(),
  adminNote: z.string().trim().max(2000).optional(),
});

export const adminUpdatePlanSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().max(255).nullable().optional(),
  monthlyPriceCents: z.number().int().min(0).nullable().optional(),
  yearlyPriceCents: z.number().int().min(0).nullable().optional(),
  isCustomPricing: z.boolean().optional(),
  isActive: z.boolean().optional(),
  trialDurationDays: z.number().int().min(1).max(90).optional(),
});

export type TrialRegistrationInput = z.infer<typeof trialRegistrationSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type VendorRegistrationInput = z.infer<typeof vendorRegistrationSchema>;
export type SupportRegistrationInput = z.infer<typeof supportRegistrationSchema>;
export type PartnerRegistrationInput = z.infer<typeof partnerRegistrationSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
