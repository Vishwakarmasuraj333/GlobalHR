import { describe, it, expect } from "vitest";
import {
  COUNTRY_DIAL_CODES,
  evaluatePasswordStrength,
  findPasswordWeakness,
  generateStrongPassword,
  hasRepeatedChars,
  hasSequentialPattern,
  isCommonWeakPassword,
  isValidInternationalPhone,
  normalizePhoneNumber,
} from "@/lib/security/password-policy";
import { registerSchema } from "@/lib/validations/schemas";

describe("Password Policy & Web Crypto Generator", () => {
  it("generates cryptographically strong unique passwords >= 12 chars with all character classes", () => {
    const p1 = generateStrongPassword(16);
    const p2 = generateStrongPassword(16);
    expect(p1).not.toBe(p2);
    expect(p1.length).toBe(16);
    expect(/[A-Z]/.test(p1)).toBe(true);
    expect(/[a-z]/.test(p1)).toBe(true);
    expect(/[0-9]/.test(p1)).toBe(true);
    expect(/[^A-Za-z0-9]/.test(p1)).toBe(true);
    expect(findPasswordWeakness(p1)).toBeNull();
    expect(evaluatePasswordStrength(p1).tier).toBe("Strong");
  });

  it("enforces minimum generated length of 12 even if lower length is passed", () => {
    const p = generateStrongPassword(6);
    expect(p.length).toBe(12);
  });

  it("detects common weak passwords including symbol/digit variants", () => {
    expect(isCommonWeakPassword("password")).toBe(true);
    expect(isCommonWeakPassword("Password123!")).toBe(true);
    expect(isCommonWeakPassword("Welcome2026!")).toBe(true);
    expect(isCommonWeakPassword("GlobalHR123")).toBe(true);
    expect(isCommonWeakPassword("V9#kR2!mQ7zP4@")).toBe(false);
  });

  it("detects repeated characters and sequential patterns", () => {
    expect(hasRepeatedChars("Aaaa9!xQ")).toBe(true);
    expect(hasRepeatedChars("Zx9!1112")).toBe(true);
    expect(hasRepeatedChars("Zx9!Kp2#")).toBe(false);

    expect(hasSequentialPattern("Abcd9!xQ")).toBe(true);
    expect(hasSequentialPattern("Pass1234!")).toBe(true);
    expect(hasSequentialPattern("MyQwerty9!")).toBe(true);
    expect(hasSequentialPattern("V9#kR2!mQ7z")).toBe(false);
  });

  it("penalizes strength tier when weak pattern exists even with character variety", () => {
    const weak = evaluatePasswordStrength("Password123!");
    expect(weak.warnings.length).toBeGreaterThan(0);
    expect(weak.tier).toBe("Fair");
    expect(weak.isStrongEnough).toBe(false);

    const strong = evaluatePasswordStrength("K9#mP4!vR8xT2@");
    expect(strong.warnings.length).toBe(0);
    expect(strong.tier).toBe("Strong");
    expect(strong.isStrongEnough).toBe(true);
  });

  it("rejects common weak, repeated, and sequential passwords in registerSchema", () => {
    const base = {
      name: "Test User",
      email: "user@example.com",
      companyName: "Example Org",
      phone: "+447700900123",
    };
    expect(registerSchema.safeParse({ ...base, password: "Password123!" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "Aaaa9!kLmN" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "Zx1234!kLmN" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: generateStrongPassword(16) }).success).toBe(true);
  });
});

describe("International Phone Normalization & Validation", () => {
  it("provides a populated country dialing code list", () => {
    expect(COUNTRY_DIAL_CODES.length).toBeGreaterThanOrEqual(15);
    expect(COUNTRY_DIAL_CODES.some((c) => c.iso === "GB" && c.dialCode === "+44")).toBe(true);
    expect(COUNTRY_DIAL_CODES.some((c) => c.iso === "IN" && c.dialCode === "+91")).toBe(true);
    expect(COUNTRY_DIAL_CODES.some((c) => c.iso === "US" && c.dialCode === "+1")).toBe(true);
  });

  it("normalizes and validates international phone numbers", () => {
    const norm = normalizePhoneNumber("+44", "7700 900-123");
    expect(norm).toBe("+447700900123");
    expect(isValidInternationalPhone(norm)).toBe(true);
    expect(isValidInternationalPhone("12345")).toBe(false);
    expect(isValidInternationalPhone("+1234567890123456")).toBe(false);
    expect(isValidInternationalPhone("abc-def-ghij")).toBe(false);
  });

  it("rejects invalid phone in registerSchema when provided", () => {
    const res = registerSchema.safeParse({
      name: "Test User",
      email: "user@example.com",
      companyName: "Example Org",
      password: generateStrongPassword(16),
      phone: "123",
    });
    expect(res.success).toBe(false);
  });
});
