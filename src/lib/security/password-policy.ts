export interface CountryDialOption {
  iso: string;
  name: string;
  dialCode: string;
}

export const COUNTRY_DIAL_CODES: CountryDialOption[] = [
  { iso: "GB", name: "United Kingdom", dialCode: "+44" },
  { iso: "US", name: "United States", dialCode: "+1" },
  { iso: "IN", name: "India", dialCode: "+91" },
  { iso: "CA", name: "Canada", dialCode: "+1" },
  { iso: "AU", name: "Australia", dialCode: "+61" },
  { iso: "AE", name: "United Arab Emirates", dialCode: "+971" },
  { iso: "SG", name: "Singapore", dialCode: "+65" },
  { iso: "DE", name: "Germany", dialCode: "+49" },
  { iso: "FR", name: "France", dialCode: "+33" },
  { iso: "IE", name: "Ireland", dialCode: "+353" },
  { iso: "NL", name: "Netherlands", dialCode: "+31" },
  { iso: "ES", name: "Spain", dialCode: "+34" },
  { iso: "IT", name: "Italy", dialCode: "+39" },
  { iso: "ZA", name: "South Africa", dialCode: "+27" },
  { iso: "NZ", name: "New Zealand", dialCode: "+64" },
  { iso: "JP", name: "Japan", dialCode: "+81" },
  { iso: "SA", name: "Saudi Arabia", dialCode: "+966" },
  { iso: "MY", name: "Malaysia", dialCode: "+60" },
  { iso: "PH", name: "Philippines", dialCode: "+63" },
  { iso: "BR", name: "Brazil", dialCode: "+55" },
  { iso: "MX", name: "Mexico", dialCode: "+52" },
];

const COMMON_WEAK_PASSWORDS = new Set([
  "password",
  "password1",
  "password12",
  "password123",
  "password1!",
  "passw0rd",
  "p@ssword",
  "p@ssw0rd",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "qwerty12",
  "qwertyui",
  "welcome1",
  "welcome123",
  "admin123",
  "administrator",
  "letmein1",
  "letmein123",
  "iloveyou",
  "abc12345",
  "abcd1234",
  "changeme",
  "changeme1",
  "changeme123",
  "globalhr",
  "globalhr1",
  "globalhr123",
  "test1234",
  "company1",
]);

const KEYBOARD_SEQUENCES = [
  "qwerty",
  "asdfgh",
  "zxcvbn",
  "qazwsx",
  "poiuyt",
  "lkjhgf",
  "mnbvcx",
];

export function hasRepeatedChars(password: string): boolean {
  return /(.)\1{2,}/.test(password);
}

export function hasSequentialPattern(password: string): boolean {
  const lower = password.toLowerCase();
  for (const seq of KEYBOARD_SEQUENCES) {
    if (lower.includes(seq) || lower.includes([...seq].reverse().join(""))) {
      return true;
    }
  }

  let ascRun = 1;
  let descRun = 1;
  for (let i = 1; i < lower.length; i++) {
    const prev = lower.charCodeAt(i - 1);
    const curr = lower.charCodeAt(i);
    const bothAlphaNum =
      ((prev >= 48 && prev <= 57) && (curr >= 48 && curr <= 57)) ||
      ((prev >= 97 && prev <= 122) && (curr >= 97 && curr <= 122));

    if (bothAlphaNum && curr === prev + 1) {
      ascRun += 1;
      descRun = 1;
    } else if (bothAlphaNum && curr === prev - 1) {
      descRun += 1;
      ascRun = 1;
    } else {
      ascRun = 1;
      descRun = 1;
    }

    if (ascRun >= 4 || descRun >= 4) {
      return true;
    }
  }
  return false;
}

export function isCommonWeakPassword(password: string): boolean {
  const normalized = password.trim().toLowerCase();
  if (COMMON_WEAK_PASSWORDS.has(normalized)) return true;
  // Also strip trailing symbols/digits to catch variants like "password2026!"
  const stripped = normalized.replace(/[^a-z]/g, "");
  if (
    stripped.length >= 6 &&
    (stripped === "password" ||
      stripped === "qwerty" ||
      stripped === "welcome" ||
      stripped === "letmein" ||
      stripped === "admin" ||
      stripped === "globalhr" ||
      stripped === "changeme")
  ) {
    return true;
  }
  return false;
}

/**
 * Shared backend/frontend check returning a human-readable weakness message,
 * or null if the password passes pattern/dictionary checks.
 */
export function findPasswordWeakness(password: string): string | null {
  if (!password) return null;
  if (isCommonWeakPassword(password)) {
    return "This password is too common. Please choose a more unique password.";
  }
  if (hasRepeatedChars(password)) {
    return "Avoid repeating the same character 3 or more times in a row.";
  }
  if (hasSequentialPattern(password)) {
    return "Avoid obvious sequential patterns like 1234, abcd, or qwerty.";
  }
  return null;
}

export interface PasswordCheckItem {
  key: "length" | "upper" | "lower" | "number" | "symbol";
  label: string;
  ok: boolean;
}

export interface PasswordStrengthResult {
  checks: PasswordCheckItem[];
  warnings: string[];
  passedCount: number;
  score: number; // 0..5
  tier: "Weak" | "Fair" | "Good" | "Strong";
  colorClass: string;
  textClass: string;
  isStrongEnough: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks: PasswordCheckItem[] = [
    { key: "length", label: "8+ characters", ok: password.length >= 8 },
    { key: "upper", label: "Uppercase (A-Z)", ok: /[A-Z]/.test(password) },
    { key: "lower", label: "Lowercase (a-z)", ok: /[a-z]/.test(password) },
    { key: "number", label: "Number (0-9)", ok: /[0-9]/.test(password) },
    { key: "symbol", label: "Symbol (!@#$)", ok: /[^A-Za-z0-9]/.test(password) },
  ];

  const warnings: string[] = [];
  if (password.length > 0) {
    if (isCommonWeakPassword(password)) {
      warnings.push("Common easily guessed password");
    }
    if (hasRepeatedChars(password)) {
      warnings.push("Contains repeated characters (e.g. aaa or 111)");
    }
    if (hasSequentialPattern(password)) {
      warnings.push("Contains sequential pattern (e.g. 1234 or abcd)");
    }
  }

  const passedCount = checks.filter((c) => c.ok).length;
  // Penalize score heavily if any weakness pattern is present
  let score = passedCount;
  if (warnings.length > 0) {
    score = Math.min(score, 2);
  }
  if (password.length >= 12 && passedCount === 5 && warnings.length === 0) {
    score = 5;
  }

  let tier: PasswordStrengthResult["tier"] = "Weak";
  let colorClass = "bg-red-500";
  let textClass = "text-red-600 dark:text-red-400";

  if (score <= 1) {
    tier = "Weak";
    colorClass = "bg-red-500";
    textClass = "text-red-600 dark:text-red-400";
  } else if (score === 2 || score === 3) {
    tier = "Fair";
    colorClass = "bg-amber-500";
    textClass = "text-amber-700 dark:text-amber-400";
  } else if (score === 4) {
    tier = "Good";
    colorClass = "bg-[#2563EB]";
    textClass = "text-[#2563EB] dark:text-[#38BDF8]";
  } else {
    tier = "Strong";
    colorClass = "bg-[#0D9488]";
    textClass = "text-[#0D9488] dark:text-teal-400";
  }

  const isStrongEnough =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    warnings.length === 0;

  return {
    checks,
    warnings,
    passedCount,
    score,
    tier,
    colorClass,
    textClass,
    isStrongEnough,
  };
}

/**
 * Generates a cryptographically secure random integer in [0, max) using
 * rejection sampling to eliminate modulo bias.
 */
function secureRandomInt(max: number): number {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") {
    throw new Error("Secure random number generation is unavailable in this browser.");
  }
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    cryptoObj.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

/**
 * Generates a genuinely random password using Web Crypto API (crypto.getRandomValues).
 * Never uses Math.random() and never returns a hardcoded fallback.
 */
export function generateStrongPassword(length = 16): string {
  const safeLength = Math.max(12, Math.min(64, Math.floor(length)));
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%&*-_+=?";
  const all = upper + lower + digits + symbols;

  const pick = (pool: string) => pool[secureRandomInt(pool.length)];

  for (let attempt = 0; attempt < 10; attempt++) {
    const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
    while (chars.length < safeLength) {
      chars.push(pick(all));
    }

    // Cryptographic Fisher-Yates shuffle
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    const candidate = chars.join("");
    if (!findPasswordWeakness(candidate)) {
      return candidate;
    }
  }

  // Reached only in astronomically rare repeated-sequence draws
  throw new Error("Could not generate a compliant random password. Please try again.");
}

export function normalizePhoneNumber(dialCode: string, localNumber: string): string {
  const cleanCode = dialCode.trim().startsWith("+")
    ? `+${dialCode.replace(/\D/g, "")}`
    : dialCode.replace(/\D/g, "")
      ? `+${dialCode.replace(/\D/g, "")}`
      : "";
  const cleanLocal = localNumber.replace(/[^\d]/g, "");
  if (!cleanLocal) return "";
  return `${cleanCode}${cleanLocal}`;
}

export function isValidInternationalPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^\+?[0-9()\s.-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}
