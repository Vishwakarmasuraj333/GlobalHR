import { describe, it, expect } from "vitest";
import {
  trialRegistrationSchema,
  loginSchema,
  registerSchema,
  vendorRegistrationSchema,
  supportRegistrationSchema,
  partnerRegistrationSchema,
  contactSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  adminUpdateUserSchema,
  adminUpdateStatusSchema,
  adminUpdateTrialSchema,
  adminUpdateContactSchema,
  adminUpdatePlanSchema,
} from "@/lib/validations/schemas";

const VALID_PASSWORD = "StrongPassword1";

describe("Trial Registration Schema", () => {
  it.each(["hero", "cta_section", "footer", "register_page"] as const)(
    "accepts valid sourceForm '%s'",
    (sourceForm) => {
      const res = trialRegistrationSchema.safeParse({
        name: "Alex Carter",
        email: "alex@carterhr.co.uk",
        companyName: "Carter HR Ltd",
        sourceForm,
      });
      expect(res.success).toBe(true);
    }
  );

  it("defaults sourceForm to hero when omitted", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "Alex Carter",
      email: "alex@carterhr.co.uk",
      companyName: "Carter HR Ltd",
    });
    expect(res.success).toBe(true);
    if (res.success) expect(res.data.sourceForm).toBe("hero");
  });

  it("rejects unknown sourceForm value", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "Alex Carter",
      email: "alex@carterhr.co.uk",
      companyName: "Carter HR Ltd",
      sourceForm: "popup_hack",
    });
    expect(res.success).toBe(false);
  });

  it("rejects overly long name exceeding 150 chars", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "A".repeat(151),
      email: "alex@carterhr.co.uk",
      companyName: "Carter HR Ltd",
    });
    expect(res.success).toBe(false);
  });

  it("rejects overly long companyName exceeding 180 chars", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "Alex Carter",
      email: "alex@carterhr.co.uk",
      companyName: "C".repeat(181),
    });
    expect(res.success).toBe(false);
  });

  it("rejects blank whitespace-only fields", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "   ",
      email: "   ",
      companyName: "   ",
    });
    expect(res.success).toBe(false);
  });

  it("allows empty honeypot website field", () => {
    const res = trialRegistrationSchema.safeParse({
      name: "Alex Carter",
      email: "alex@carterhr.co.uk",
      companyName: "Carter HR Ltd",
      website: "",
    });
    expect(res.success).toBe(true);
  });
});

describe("Login & Register Schemas", () => {
  it("accepts standard email + password login", () => {
    expect(loginSchema.safeParse({ email: "u@test.com", password: "x" }).success).toBe(true);
  });

  it("rejects malformed email in login", () => {
    expect(loginSchema.safeParse({ email: "u@test", password: "x" }).success).toBe(false);
  });

  it("rejects empty password in login", () => {
    expect(loginSchema.safeParse({ email: "u@test.com", password: "" }).success).toBe(false);
  });

  it("requires uppercase letter in register password", () => {
    const res = registerSchema.safeParse({
      name: "Sam Lee",
      email: "sam@lee.com",
      companyName: "Lee Co",
      password: "lowercasepassword1",
    });
    expect(res.success).toBe(false);
  });

  it("requires lowercase letter in register password", () => {
    const res = registerSchema.safeParse({
      name: "Sam Lee",
      email: "sam@lee.com",
      companyName: "Lee Co",
      password: "UPPERCASEPASSWORD1",
    });
    expect(res.success).toBe(false);
  });

  it("requires digit in register password", () => {
    const res = registerSchema.safeParse({
      name: "Sam Lee",
      email: "sam@lee.com",
      companyName: "Lee Co",
      password: "NoDigitsPassword",
    });
    expect(res.success).toBe(false);
  });

  it("rejects password shorter than 8 characters", () => {
    const res = registerSchema.safeParse({
      name: "Sam Lee",
      email: "sam@lee.com",
      companyName: "Lee Co",
      password: "Ab1",
    });
    expect(res.success).toBe(false);
  });

  it("rejects password longer than 128 characters", () => {
    const res = registerSchema.safeParse({
      name: "Sam Lee",
      email: "sam@lee.com",
      companyName: "Lee Co",
      password: `Aa1${"x".repeat(126)}`,
    });
    expect(res.success).toBe(false);
  });

  it("accepts optional jobTitle and phone on registration", () => {
    const res = registerSchema.safeParse({
      name: "Sam Lee",
      email: "sam@lee.com",
      companyName: "Lee Co",
      password: VALID_PASSWORD,
      jobTitle: "HR Director",
      phone: "+44 20 7946 0000",
    });
    expect(res.success).toBe(true);
  });
});

describe("Ecosystem Registration Schemas", () => {
  const base = {
    name: "Nadia Patel",
    email: "nadia@hrpartners.co.uk",
    companyName: "HR Partners UK",
    password: VALID_PASSWORD,
  };

  it("accepts valid vendor application with URL", () => {
    expect(
      vendorRegistrationSchema.safeParse({
        ...base,
        businessWebsite: "https://hrpartners.co.uk",
        category: "Payroll",
        description: "Integrated cloud payroll solutions for UK SMEs.",
      }).success
    ).toBe(true);
  });

  it("accepts valid vendor application with empty businessWebsite", () => {
    expect(
      vendorRegistrationSchema.safeParse({
        ...base,
        businessWebsite: "",
        category: "Biometrics",
        description: "Hardware time-tracking devices and installation.",
      }).success
    ).toBe(true);
  });

  it("rejects invalid vendor businessWebsite URL", () => {
    expect(
      vendorRegistrationSchema.safeParse({
        ...base,
        businessWebsite: "not-a-valid-url",
        category: "Payroll",
        description: "Integrated cloud payroll solutions for UK SMEs.",
      }).success
    ).toBe(false);
  });

  it("rejects too-short vendor description", () => {
    expect(
      vendorRegistrationSchema.safeParse({
        ...base,
        category: "Payroll",
        description: "Short",
      }).success
    ).toBe(false);
  });

  it("accepts valid support specialist application", () => {
    expect(
      supportRegistrationSchema.safeParse({
        ...base,
        specialty: "HRIS Migrations",
        experience: "6 years migrating SME payroll and HR systems.",
      }).success
    ).toBe(true);
  });

  it("rejects missing support specialty", () => {
    expect(
      supportRegistrationSchema.safeParse({
        ...base,
        specialty: "A",
        experience: "6 years migrating SME payroll and HR systems.",
      }).success
    ).toBe(false);
  });

  it("accepts valid partner application", () => {
    expect(
      partnerRegistrationSchema.safeParse({
        ...base,
        region: "United Kingdom",
        businessWebsite: "https://partner.example.com",
        notes: "Covering 40+ SMB HR clients.",
      }).success
    ).toBe(true);
  });

  it("rejects missing partner region", () => {
    expect(
      partnerRegistrationSchema.safeParse({
        ...base,
        region: "",
      }).success
    ).toBe(false);
  });
});

describe("Contact Schema (Extended Fields)", () => {
  const validContact = {
    fullName: "Priya Sharma",
    email: "priya@acme.co.uk",
    phone: "+44 20 7946 0000",
    companyWebsite: "https://acme.co.uk",
    company: "Acme UK Ltd",
    subject: "Product Walkthrough",
    message: "We have 65 staff and would like a full demo next week.",
  };

  it("accepts full contact payload with phone and companyWebsite", () => {
    expect(contactSchema.safeParse(validContact).success).toBe(true);
  });

  it("accepts domain-only companyWebsite without protocol", () => {
    expect(
      contactSchema.safeParse({ ...validContact, companyWebsite: "acme.co.uk" }).success
    ).toBe(true);
  });

  it("accepts empty optional phone and companyWebsite", () => {
    expect(
      contactSchema.safeParse({ ...validContact, phone: "", companyWebsite: "" }).success
    ).toBe(true);
  });

  it("rejects invalid companyWebsite without TLD", () => {
    expect(
      contactSchema.safeParse({ ...validContact, companyWebsite: "localhost" }).success
    ).toBe(false);
  });

  it("rejects companyWebsite containing spaces", () => {
    expect(
      contactSchema.safeParse({ ...validContact, companyWebsite: "bad url here" }).success
    ).toBe(false);
  });

  it("rejects invalid phone characters", () => {
    expect(
      contactSchema.safeParse({ ...validContact, phone: "call-me-now!" }).success
    ).toBe(false);
  });

  it("accepts phone numbers with parentheses, dashes, and dots", () => {
    expect(
      contactSchema.safeParse({ ...validContact, phone: "+1 (415) 555-0199.2" }).success
    ).toBe(true);
  });

  it("rejects message under 10 characters", () => {
    expect(contactSchema.safeParse({ ...validContact, message: "Too short" }).success).toBe(
      false
    );
  });

  it("rejects message exceeding 4000 characters", () => {
    expect(
      contactSchema.safeParse({ ...validContact, message: "x".repeat(4001) }).success
    ).toBe(false);
  });

  it("rejects short subject under 3 characters", () => {
    expect(contactSchema.safeParse({ ...validContact, subject: "Hi" }).success).toBe(false);
  });

  it("trims whitespace from fullName and email", () => {
    const res = contactSchema.safeParse({
      ...validContact,
      fullName: "  Priya Sharma  ",
      email: "  priya@acme.co.uk  ",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.fullName).toBe("Priya Sharma");
      expect(res.data.email).toBe("priya@acme.co.uk");
    }
  });
});

describe("Password Reset & Verification Schemas", () => {
  it("validates forgotPasswordSchema email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "bad" }).success).toBe(false);
  });

  it("rejects short reset token under 16 chars", () => {
    expect(
      resetPasswordSchema.safeParse({ token: "short", password: VALID_PASSWORD }).success
    ).toBe(false);
  });

  it("accepts valid reset token and strong password", () => {
    expect(
      resetPasswordSchema.safeParse({
        token: "a".repeat(64),
        password: VALID_PASSWORD,
      }).success
    ).toBe(true);
  });

  it("validates verifyEmailSchema token length", () => {
    expect(verifyEmailSchema.safeParse({ token: "tiny" }).success).toBe(false);
    expect(verifyEmailSchema.safeParse({ token: "b".repeat(32) }).success).toBe(true);
  });
});

describe("Admin Update Schemas", () => {
  it("accepts valid admin user role & status update", () => {
    expect(
      adminUpdateUserSchema.safeParse({
        status: "ACTIVE",
        roleSlug: "HR_MANAGER",
        jobTitle: null,
      }).success
    ).toBe(true);
  });

  it("rejects invalid user roleSlug", () => {
    expect(adminUpdateUserSchema.safeParse({ roleSlug: "ROOT_GOD" }).success).toBe(false);
  });

  it("accepts all valid application statuses", () => {
    for (const status of ["PENDING", "APPROVED", "ACTIVE", "SUSPENDED", "REJECTED"]) {
      expect(adminUpdateStatusSchema.safeParse({ status }).success).toBe(true);
    }
  });

  it("rejects invalid application status", () => {
    expect(adminUpdateStatusSchema.safeParse({ status: "UNKNOWN" }).success).toBe(false);
  });

  it("validates extendDays bounds on trial updates", () => {
    expect(adminUpdateTrialSchema.safeParse({ extendDays: 14 }).success).toBe(true);
    expect(adminUpdateTrialSchema.safeParse({ extendDays: 0 }).success).toBe(false);
    expect(adminUpdateTrialSchema.safeParse({ extendDays: 366 }).success).toBe(false);
    expect(adminUpdateTrialSchema.safeParse({ extendDays: 7.5 }).success).toBe(false);
  });

  it("validates contact status transitions", () => {
    for (const status of ["NEW", "IN_PROGRESS", "RESOLVED", "ARCHIVED"]) {
      expect(adminUpdateContactSchema.safeParse({ status }).success).toBe(true);
    }
    expect(adminUpdateContactSchema.safeParse({ status: "CLOSED" }).success).toBe(false);
  });

  it("validates plan updates and rejects negative pricing", () => {
    expect(
      adminUpdatePlanSchema.safeParse({
        name: "Growth",
        monthlyPriceCents: 4900,
        trialDurationDays: 14,
      }).success
    ).toBe(true);
    expect(adminUpdatePlanSchema.safeParse({ monthlyPriceCents: -100 }).success).toBe(false);
    expect(adminUpdatePlanSchema.safeParse({ trialDurationDays: 91 }).success).toBe(false);
  });
});
