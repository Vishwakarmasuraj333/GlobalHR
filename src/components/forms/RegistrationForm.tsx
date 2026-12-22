"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Sparkles,
} from "lucide-react";
import {
  registerSchema,
  vendorRegistrationSchema,
  supportRegistrationSchema,
  partnerRegistrationSchema,
} from "@/lib/validations/schemas";
import {
  COUNTRY_DIAL_CODES,
  generateStrongPassword,
  isValidInternationalPhone,
  normalizePhoneNumber,
} from "@/lib/security/password-policy";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

type AccountType = "STANDARD" | "VENDOR" | "SUPPORT" | "PARTNER";

interface RegistrationFormValues {
  name: string;
  email: string;
  companyName: string;
  password: string;
  jobTitle?: string;
  phone?: string;
  website?: string;
  businessWebsite?: string;
  category?: string;
  description?: string;
  specialty?: string;
  experience?: string;
  region?: string;
  notes?: string;
}

interface TrialSuccessInfo {
  id: string;
  startedAt: string;
  expiresAt: string;
  durationDays: number;
}

const SCHEMA_MAP = {
  STANDARD: registerSchema,
  VENDOR: vendorRegistrationSchema,
  SUPPORT: supportRegistrationSchema,
  PARTNER: partnerRegistrationSchema,
};

function RequiredLabel({ text }: { text: string }) {
  return (
    <>
      {text} <span className="text-red-500 font-semibold" aria-hidden="true">*</span>
    </>
  );
}

export function RegistrationForm({ type }: { type: AccountType }) {
  const router = useRouter();
  const [dialCode, setDialCode] = useState("+44");
  const [localPhone, setLocalPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [trialResult, setTrialResult] = useState<TrialSuccessInfo | null>(null);
  const [createdRedirect, setCreatedRedirect] = useState<string | null>(null);
  const [suggestedPassword, setSuggestedPassword] = useState<string | null>(null);
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(SCHEMA_MAP[type] as any),
    defaultValues: {
      name: "",
      email: "",
      companyName: "",
      password: "",
      jobTitle: "",
      phone: "",
      website: "",
    },
  });

  const handleGeneratePassword = () => {
    setGeneratorError(null);
    try {
      const generated = generateStrongPassword(14);
      setValue("password", generated, { shouldValidate: true, shouldDirty: true });
      setSuggestedPassword(generated);
      setCopied(false);
    } catch (err) {
      setGeneratorError(
        err instanceof Error
          ? err.message
          : "Secure password generation is not available in this browser."
      );
    }
  };

  const handleCopySuggested = async () => {
    if (!suggestedPassword) return;
    try {
      await navigator.clipboard.writeText(suggestedPassword);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setGeneratorError("Unable to copy automatically. Please select and copy manually.");
    }
  };

  const syncPhoneValue = (nextCode: string, nextLocal: string) => {
    const normalized = normalizePhoneNumber(nextCode, nextLocal);
    setValue("phone", normalized, { shouldDirty: true, shouldValidate: false });
    if (nextLocal.trim() && !isValidInternationalPhone(normalized)) {
      setPhoneError("Enter a valid phone number (7–15 digits including country code).");
    } else {
      setPhoneError(null);
    }
  };

  async function onSubmit(values: RegistrationFormValues) {
    setFeedback(null);
    setGeneratorError(null);

    const normalizedPhone = normalizePhoneNumber(dialCode, localPhone);
    if (!localPhone.trim()) {
      setPhoneError("Phone number is required.");
      return;
    }
    if (!isValidInternationalPhone(normalizedPhone)) {
      setPhoneError("Please enter a valid international phone number (7–15 digits).");
      return;
    }
    setPhoneError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          email: values.email.trim().toLowerCase(),
          phone: normalizedPhone,
          type,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          for (const [k, msgs] of Object.entries(data.fieldErrors)) {
            if (Array.isArray(msgs) && msgs[0]) {
              if (k === "phone") {
                setPhoneError(String(msgs[0]));
              } else {
                setError(k as keyof RegistrationFormValues, {
                  type: "server",
                  message: String(msgs[0]),
                });
              }
            }
          }
        }
        setFeedback({
          type: "error",
          message: data.error ?? "Unable to complete registration. Please check your details.",
        });
        return;
      }

      if (data.trial && typeof data.trial.expiresAt === "string") {
        setTrialResult(data.trial as TrialSuccessInfo);
      }
      setCreatedRedirect(data.redirectTo ?? "/dashboard");
      setFeedback({
        type: "success",
        message: data.message ?? "Account created successfully.",
      });
      setSuggestedPassword(null);

      window.setTimeout(() => {
        router.push(data.redirectTo ?? "/dashboard");
        router.refresh();
      }, 1200);
    } catch {
      setFeedback({
        type: "error",
        message: "Network error. Your form entries are preserved — please try again.",
      });
    }
  }

  const ctaLabel: Record<AccountType, string> = {
    STANDARD: "Create Account & Start 14-Day Trial",
    VENDOR: "Submit Vendor Registration",
    SUPPORT: "Submit Support Registration",
    PARTNER: "Submit Partner Application",
  };

  if (feedback?.type === "success" && createdRedirect) {
    return (
      <div
        role="status"
        className="animate-modal-in rounded-xl border border-teal-200 bg-teal-50/70 p-6 text-center dark:border-teal-500/40 dark:bg-teal-950/30"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0D9488] text-white shadow-sm">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-heading text-xl font-bold text-[#0B1F3A] dark:text-[#F8FAFC]">
          {type === "STANDARD" ? "Your account is ready" : "Application submitted"}
        </h2>
        <p className="mt-2 text-sm text-[#172033] dark:text-[#E2E8F0]">
          {feedback.message}
        </p>
        {trialResult && (
          <div className="mt-4 inline-flex flex-col gap-1 rounded-lg border border-teal-200 bg-white px-4 py-2.5 text-xs text-[#172033] dark:border-teal-500/30 dark:bg-[#172338] dark:text-[#E2E8F0]">
            <span>
              <strong>Trial Started:</strong> {formatDate(trialResult.startedAt)}
            </span>
            <span>
              <strong>Trial Expires:</strong> {formatDate(trialResult.expiresAt)} ({trialResult.durationDays} days)
            </span>
          </div>
        )}
        <div className="mt-6">
          <Button
            type="button"
            variant="primaryBlue"
            onClick={() => {
              router.push(createdRedirect);
              router.refresh();
            }}
          >
            Continue to Workspace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={<RequiredLabel text="Full Name" />}
          autoComplete="name"
          required
          aria-required="true"
          placeholder="Enter your full name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label={<RequiredLabel text="Work Email" />}
          type="email"
          autoComplete="email"
          required
          aria-required="true"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={<RequiredLabel text="Company / Organization" />}
          autoComplete="organization"
          required
          aria-required="true"
          placeholder="Enter your company name"
          error={errors.companyName?.message}
          {...register("companyName")}
        />
        <Input
          label="Job Title"
          autoComplete="organization-title"
          placeholder="e.g. HR Manager"
          error={errors.jobTitle?.message}
          {...register("jobTitle")}
        />
      </div>

      {/* International Phone Number with Country Dial Code Selector */}
      <div>
        <label
          htmlFor="register-phone-input"
          className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-[#A7B4C8]"
        >
          <RequiredLabel text="Phone Number" />
        </label>
        <div className="flex gap-2">
          <select
            aria-label="Country dialing code"
            value={dialCode}
            onChange={(e) => {
              const nextCode = e.target.value;
              setDialCode(nextCode);
              syncPhoneValue(nextCode, localPhone);
            }}
            className="h-11 w-[124px] sm:w-[144px] shrink-0 rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-[#172033] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
          >
            {COUNTRY_DIAL_CODES.map((c) => (
              <option key={`${c.iso}-${c.dialCode}`} value={c.dialCode}>
                {c.iso} ({c.dialCode})
              </option>
            ))}
          </select>
          <input
            id="register-phone-input"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            aria-required="true"
            aria-invalid={Boolean(phoneError)}
            placeholder="Enter phone number"
            value={localPhone}
            onChange={(e) => {
              const nextLocal = e.target.value;
              setLocalPhone(nextLocal);
              syncPhoneValue(dialCode, nextLocal);
            }}
            className={`h-11 flex-1 min-w-0 rounded border bg-white px-3.5 text-sm text-[#172033] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 dark:bg-[#0B1220] dark:text-[#F8FAFC] ${
              phoneError
                ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:border-[#2563EB] focus:ring-[#2563EB]/25 dark:border-[#334155]"
            }`}
          />
        </div>
        {phoneError && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
            {phoneError}
          </p>
        )}
      </div>

      {/* Password Field + Real Strong Password Suggestion */}
      <div>
        <Input
          label={<RequiredLabel text="Password" />}
          type="password"
          autoComplete="new-password"
          required
          aria-required="true"
          placeholder="Strong password (8+ chars)"
          error={errors.password?.message}
          {...register("password")}
        />
        <button
          type="button"
          onClick={handleGeneratePassword}
          className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#087CC1] transition-colors hover:text-[#10243D] dark:text-[#38BDF8] dark:hover:text-white"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Suggest strong password
        </button>
        {generatorError && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
            {generatorError}
          </p>
        )}
      </div>

      {suggestedPassword && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-[#10243D] dark:border-[#38BDF8]/30 dark:bg-[#2563EB]/15 dark:text-[#F8FAFC]">
          <div className="flex items-center gap-2 min-w-0">
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#087CC1] dark:text-[#38BDF8]" aria-hidden="true" />
            <span className="font-medium shrink-0">Suggested:</span>
            <code className="font-mono font-semibold text-[#045089] select-all truncate dark:text-[#38BDF8]">
              {suggestedPassword}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopySuggested}
            className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#087CC1] transition-colors hover:bg-[#087CC1] hover:text-white dark:border-[#334155] dark:bg-[#172338] dark:text-[#38BDF8] dark:hover:bg-[#2563EB] dark:hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
      )}

      {/* Role-Specific Fields */}
      {type === "VENDOR" && (
        <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-[#334155]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={<RequiredLabel text="Vendor Category" />}
              required
              aria-required="true"
              placeholder="e.g. Payroll, Benefits, Training"
              error={errors.category?.message}
              {...register("category")}
            />
            <Input
              label="Website"
              placeholder="https://yourcompany.com"
              error={errors.businessWebsite?.message}
              {...register("businessWebsite")}
            />
          </div>
          <div>
            <label
              htmlFor="vendor-desc"
              className="block text-xs font-medium text-slate-600 mb-1.5 dark:text-[#A7B4C8]"
            >
              <RequiredLabel text="Service / Product Description" />
            </label>
            <textarea
              id="vendor-desc"
              rows={3}
              required
              aria-required="true"
              placeholder="Briefly describe the HR services or solutions you offer..."
              {...register("description")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      )}

      {type === "SUPPORT" && (
        <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-[#334155]">
          <Input
            label={<RequiredLabel text="Specialty" />}
            required
            aria-required="true"
            placeholder="e.g. Payroll Support, Onboarding, Compliance"
            error={errors.specialty?.message}
            {...register("specialty")}
          />
          <div>
            <label
              htmlFor="support-exp"
              className="block text-xs font-medium text-slate-600 mb-1.5 dark:text-[#A7B4C8]"
            >
              <RequiredLabel text="Relevant Experience" />
            </label>
            <textarea
              id="support-exp"
              rows={3}
              required
              aria-required="true"
              placeholder="Share your experience supporting HR or SaaS platforms..."
              {...register("experience")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
            />
            {errors.experience && (
              <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
                {errors.experience.message}
              </p>
            )}
          </div>
        </div>
      )}

      {type === "PARTNER" && (
        <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-[#334155]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={<RequiredLabel text="Target Region" />}
              required
              aria-required="true"
              placeholder="e.g. UK & Europe, North America, APAC"
              error={errors.region?.message}
              {...register("region")}
            />
            <Input
              label="Website"
              placeholder="https://partnerfirm.com"
              error={errors.businessWebsite?.message}
              {...register("businessWebsite")}
            />
          </div>
          <div>
            <label
              htmlFor="partner-notes"
              className="block text-xs font-medium text-slate-600 mb-1.5 dark:text-[#A7B4C8]"
            >
              Partnership Notes
            </label>
            <textarea
              id="partner-notes"
              rows={3}
              placeholder="Tell us about your advisory or channel capabilities..."
              {...register("notes")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:border-[#334155] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
            />
          </div>
        </div>
      )}

      {feedback?.type === "error" && (
        <Toast type="error" message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      <Button
        type="submit"
        variant="primaryBlue"
        size="lg"
        className="w-full shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
        isLoading={isSubmitting}
      >
        {ctaLabel[type]}
      </Button>

      <p className="text-center text-xs text-[#64748B] dark:text-[#A7B4C8] pt-1">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#2563EB] hover:text-[#0B1F3A] transition-colors dark:text-[#38BDF8] dark:hover:text-white"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
