"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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

export function RegistrationForm({ type }: { type: AccountType }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setError,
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
          label="Full Name *"
          placeholder="Your full name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Work Email *"
          type="email"
          placeholder="name@company.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Company / Organization *"
          placeholder="Company Name"
          error={errors.companyName?.message}
          {...register("companyName")}
        />
        <Input
          label="Phone Number"
          placeholder="+1 555 0100"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Job Title"
          placeholder="e.g. HR Manager"
          error={errors.jobTitle?.message}
          {...register("jobTitle")}
        />
        <Input
          label="Password *"
          type="password"
          autoComplete="new-password"
          placeholder="Min 8 chars, A-Z, a-z, 0-9"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>

      {type === "VENDOR" && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Vendor Category *"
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
              Service / Product Description *
            </label>
            <textarea
              rows={3}
              placeholder="Describe the products or HR services you offer..."
              {...register("description")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-brand-charcoal focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      )}

      {type === "SUPPORT" && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <Input
            label="Specialty *"
            placeholder="e.g. Onboarding, HRIS Implementation, Payroll Support"
            error={errors.specialty?.message}
            {...register("specialty")}
          />
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Relevant Experience *
            </label>
            <textarea
              rows={3}
              placeholder="Summarize your HR software or client support experience..."
              {...register("experience")}
              className="w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-brand-charcoal focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
            />
            {errors.experience && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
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
              label="Target Region *"
              placeholder="e.g. EMEA, North America, APAC"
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
        variant={type === "STANDARD" ? "orange" : "darkBlue"}
        size="lg"
        className="w-full"
        isLoading={isSubmitting}
      >
        {ctaLabel[type]}
      </Button>

      <p className="text-center text-xs text-slate-600 pt-1">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-dark hover:text-brand-blue">
          Sign in here
        </Link>
      </p>
    </form>
  );
}
