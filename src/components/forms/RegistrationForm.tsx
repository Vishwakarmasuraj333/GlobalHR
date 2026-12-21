"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, KeyRound, Sparkles, X } from "lucide-react";
import {
  registerSchema,
  vendorRegistrationSchema,
  supportRegistrationSchema,
  partnerRegistrationSchema,
} from "@/lib/validations/schemas";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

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

const SCHEMA_MAP = {
  STANDARD: registerSchema,
  VENDOR: vendorRegistrationSchema,
  SUPPORT: supportRegistrationSchema,
  PARTNER: partnerRegistrationSchema,
};

function generateStrongPassword(length = 14): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%&*-_+=?";
  const all = upper + lower + digits + symbols;

  const pick = (pool: string) => {
    const buf = new Uint32Array(1);
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(buf);
      return pool[buf[0] % pool.length];
    }
    return pool[0];
  };

  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }

  // Fisher-Yates shuffle using crypto RNG
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(buf);
      const j = buf[0] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
  }
  return chars.join("");
}

function RequiredLabel({ text }: { text: string }) {
  return (
    <>
      {text} <span className="text-red-500 font-semibold">*</span>
    </>
  );
}

export function RegistrationForm({ type }: { type: AccountType }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [suggestedPassword, setSuggestedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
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

  const passwordValue = watch("password") ?? "";

  const strength = useMemo(() => {
    const checks = [
      { label: "8+ characters", ok: passwordValue.length >= 8 },
      { label: "Uppercase (A-Z)", ok: /[A-Z]/.test(passwordValue) },
      { label: "Lowercase (a-z)", ok: /[a-z]/.test(passwordValue) },
      { label: "Number (0-9)", ok: /[0-9]/.test(passwordValue) },
      { label: "Symbol (!@#$)", ok: /[^A-Za-z0-9]/.test(passwordValue) },
    ];
    const passed = checks.filter((c) => c.ok).length;
    const tier =
      passed <= 1
        ? { label: "Weak", color: "bg-red-500", text: "text-red-600" }
        : passed === 2 || passed === 3
          ? { label: "Fair", color: "bg-sky-400", text: "text-sky-700" }
          : passed === 4
            ? { label: "Good", color: "bg-[#087CC1]", text: "text-[#087CC1]" }
            : { label: "Strong", color: "bg-emerald-500", text: "text-emerald-700" };
    return { checks, passed, tier };
  }, [passwordValue]);

  const handleSuggestPassword = () => {
    const generated = generateStrongPassword(14);
    setValue("password", generated, { shouldValidate: true, shouldDirty: true });
    setSuggestedPassword(generated);
    setCopied(false);
  };

  const handleCopySuggested = async () => {
    if (!suggestedPassword) return;
    try {
      await navigator.clipboard.writeText(suggestedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  async function onSubmit(values: RegistrationFormValues) {
    setFeedback(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, type }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          for (const [k, msgs] of Object.entries(data.fieldErrors)) {
            if (Array.isArray(msgs) && msgs[0]) {
              setError(k as keyof RegistrationFormValues, {
                type: "server",
                message: String(msgs[0]),
              });
            }
          }
        }
        setFeedback({
          type: "error",
          message: data.error ?? "Unable to complete registration.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: data.message ?? "Registration completed successfully!",
      });

      setTimeout(() => {
        router.push(data.redirectTo ?? "/dashboard");
        router.refresh();
      }, 900);
    } catch {
      setFeedback({
        type: "error",
        message: "Network error. Please try again.",
      });
    }
  }

  const ctaLabel: Record<AccountType, string> = {
    STANDARD: "Create Account & Start 14-Day Trial",
    VENDOR: "Submit Vendor Registration",
    SUPPORT: "Submit Support Registration",
    PARTNER: "Submit Partner Application",
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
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
          placeholder="Your full name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label={<RequiredLabel text="Work Email" />}
          type="email"
          autoComplete="email"
          required
          aria-required="true"
          placeholder="name@company.com"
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
          placeholder="Company Name"
          error={errors.companyName?.message}
          {...register("companyName")}
        />
        <Input
          label="Phone Number"
          type="tel"
          autoComplete="tel"
          placeholder="+44 20 7946 0000"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Job Title"
          autoComplete="organization-title"
          placeholder="e.g. HR Manager"
          error={errors.jobTitle?.message}
          {...register("jobTitle")}
        />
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
            onClick={handleSuggestPassword}
            className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#087CC1] transition-colors hover:text-[#10243D]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Suggest strong password
          </button>
        </div>
      </div>

      {suggestedPassword && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-[#10243D]">
          <div className="flex items-center gap-2 min-w-0">
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#087CC1]" aria-hidden="true" />
            <span className="font-medium">Suggested:</span>
            <code className="font-mono font-semibold text-[#045089] select-all truncate">
              {suggestedPassword}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopySuggested}
            className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#087CC1] transition-colors hover:bg-[#087CC1] hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>
      )}

      {/* Real-time Password Strength Meter */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="font-medium text-slate-600">Password strength</span>
          <span className={`font-semibold ${passwordValue ? strength.tier.text : "text-slate-400"}`}>
            {passwordValue ? strength.tier.label : "Enter password"}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1 mb-2.5" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((step) => (
            <span
              key={step}
              className={`h-1.5 rounded-full transition-colors duration-200 ${
                passwordValue && strength.passed >= step
                  ? strength.tier.color
                  : "bg-slate-200"
              }`}
            />
          ))}
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1 text-[11px]">
          {strength.checks.map((c) => (
            <li
              key={c.label}
              className={`flex items-center gap-1.5 ${
                c.ok ? "text-emerald-700 font-medium" : "text-slate-500"
              }`}
            >
              {c.ok ? (
                <Check className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <X className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              )}
              <span>{c.label}</span>
            </li>
          ))}
        </ul>
      </div>

      {type === "VENDOR" && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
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
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              <RequiredLabel text="Service / Product Description" />
            </label>
            <textarea
              rows={3}
              required
              aria-required="true"
              placeholder="Briefly describe the HR services or solutions you offer..."
              {...register("description")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-brand-charcoal focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      )}

      {type === "SUPPORT" && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <Input
            label={<RequiredLabel text="Specialty" />}
            required
            aria-required="true"
            placeholder="e.g. Payroll Support, Cloud Onboarding, Compliance"
            error={errors.specialty?.message}
            {...register("specialty")}
          />
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              <RequiredLabel text="Relevant Experience" />
            </label>
            <textarea
              rows={3}
              required
              aria-required="true"
              placeholder="Share your experience supporting HR or SaaS platforms..."
              {...register("experience")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-brand-charcoal focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
            />
            {errors.experience && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.experience.message}
              </p>
            )}
          </div>
        </div>
      )}

      {type === "PARTNER" && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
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
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Partnership Notes
            </label>
            <textarea
              rows={3}
              placeholder="Tell us about your advisory or channel capabilities..."
              {...register("notes")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-brand-charcoal focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
            />
          </div>
        </div>
      )}

      {feedback && <Toast type={feedback.type} message={feedback.message} />}

      <Button
        type="submit"
        variant="primaryBlue"
        size="lg"
        className="w-full bg-[#087CC1] text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#10243D] hover:shadow-xl"
        isLoading={isSubmitting}
      >
        {ctaLabel[type]}
      </Button>

      <p className="text-center text-xs text-slate-600 pt-1">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#087CC1] hover:text-[#10243D] transition-colors">
          Sign in here
        </Link>
      </p>
    </form>
  );
}
