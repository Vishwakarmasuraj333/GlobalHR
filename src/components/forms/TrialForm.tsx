"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { z } from "zod";
import { trialRegistrationSchema } from "@/lib/validations/schemas";
import { cn } from "@/lib/utils";

type TrialFormValues = z.input<typeof trialRegistrationSchema>;

interface TrialFormProps {
  variant: "hero" | "light" | "footer";
  sourceForm: "hero" | "cta_section" | "footer" | "register_page";
}

export function TrialForm({ variant, sourceForm }: TrialFormProps) {
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TrialFormValues>({
    resolver: zodResolver(trialRegistrationSchema),
    defaultValues: {
      name: "",
      email: "",
      companyName: "",
      sourceForm,
      website: "",
    },
  });

  async function onSubmit(values: TrialFormValues) {
    setFeedback(null);
    try {
      const response = await fetch("/api/trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, sourceForm }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          for (const [field, messages] of Object.entries(data.fieldErrors)) {
            if (Array.isArray(messages) && messages[0]) {
              setError(field as keyof TrialFormValues, {
                type: "server",
                message: String(messages[0]),
              });
            }
          }
        }
        setFeedback({
          type: "error",
          message:
            data.error ?? "Could not start your free trial. Please try again.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message:
          data.message ??
          "Your 14-day free trial is active! Please check your email for setup instructions.",
      });
      reset({
        name: "",
        email: "",
        companyName: "",
        sourceForm,
        website: "",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  }

  const formIdPrefix = `trial-${sourceForm}`;

  if (variant === "footer") {
    return (
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-3"
        aria-label="Footer Free Trial Sign Up Form"
      >
        {/* Honeypot anti-spam field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register("website")}
        />

        <div>
          <label
            htmlFor={`${formIdPrefix}-name`}
            className="block text-[11px] font-medium text-slate-300 mb-1"
          >
            Name <span className="text-[#56C2F0]">*</span>
          </label>
          <input
            id={`${formIdPrefix}-name`}
            type="text"
            placeholder="Name"
            required
            aria-required="true"
            {...register("name")}
            className="w-full h-10 rounded-sm border border-slate-500/80 bg-transparent px-3 text-xs text-white placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
          />
          {errors.name && (
            <p className="mt-1 text-[11px] font-medium text-red-400" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formIdPrefix}-email`}
            className="block text-[11px] font-medium text-slate-300 mb-1"
          >
            Email Address <span className="text-[#56C2F0]">*</span>
          </label>
          <input
            id={`${formIdPrefix}-email`}
            type="email"
            placeholder="Email Address"
            required
            {...register("email")}
            className="w-full h-10 rounded-sm border border-slate-500/80 bg-transparent px-3 text-xs text-white placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
          />
          {errors.email && (
            <p className="mt-1 text-[11px] font-medium text-red-400" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formIdPrefix}-company`}
            className="block text-[11px] font-medium text-slate-300 mb-1"
          >
            Company Name <span className="text-[#56C2F0]">*</span>
          </label>
          <input
            id={`${formIdPrefix}-company`}
            type="text"
            placeholder="Company Name"
            required
            aria-required="true"
            {...register("companyName")}
            className="w-full h-10 rounded-sm border border-slate-500/80 bg-transparent px-3 text-xs text-white placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
          />
          {errors.companyName && (
            <p className="mt-1 text-[11px] font-medium text-red-400" role="alert">
              {errors.companyName.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-dark px-6 text-xs font-semibold text-white transition-all hover:bg-brand-dark-hover disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Start Free Trial
        </button>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "flex items-start gap-2 rounded border px-3 py-2 text-[11px] leading-snug",
              feedback.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/70 text-emerald-200"
                : "border-red-400/40 bg-red-950/70 text-red-200"
            )}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </form>
    );
  }

  if (variant === "hero") {
    return (
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-[920px] mx-auto"
        aria-label="Hero Free Trial Registration Form"
      >
        {/* Honeypot anti-spam field */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register("website")}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_205px] items-start">
          <div>
            <label htmlFor={`${formIdPrefix}-name`} className="sr-only">
              Name
            </label>
            <input
              id={`${formIdPrefix}-name`}
              type="text"
              placeholder="Name *"
              required
              aria-required="true"
              {...register("name")}
              className="h-[46px] w-full rounded bg-white px-4 text-sm text-brand-charcoal placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#21A5E5]"
            />
            {errors.name && (
              <p
                role="alert"
                className="mt-1.5 text-left text-xs font-semibold text-red-400 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${formIdPrefix}-email`} className="sr-only">
              Email Address
            </label>
            <input
              id={`${formIdPrefix}-email`}
              type="email"
              placeholder="Email Address *"
              required
              aria-required="true"
              {...register("email")}
              className="h-[46px] w-full rounded bg-white px-4 text-sm text-brand-charcoal placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#21A5E5]"
            />
            {errors.email && (
              <p
                role="alert"
                className="mt-1.5 text-left text-xs font-semibold text-red-400 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${formIdPrefix}-company`} className="sr-only">
              Company Name
            </label>
            <input
              id={`${formIdPrefix}-company`}
              type="text"
              placeholder="Company Name *"
              required
              aria-required="true"
              {...register("companyName")}
              className="h-[46px] w-full rounded bg-white px-4 text-sm text-brand-charcoal placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#21A5E5]"
            />
            {errors.companyName && (
              <p
                role="alert"
                className="mt-1.5 text-left text-xs font-semibold text-red-400 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
              >
                {errors.companyName.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#087CC1] px-7 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#10243D] hover:shadow-xl disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Start Free Trial
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "mt-4 mx-auto max-w-xl flex items-start gap-2.5 rounded-md border px-4 py-3 text-left text-sm shadow-lg backdrop-blur-sm",
              feedback.type === "success"
                ? "border-emerald-300/60 bg-emerald-950/85 text-emerald-100"
                : "border-red-300/60 bg-red-950/85 text-red-100"
            )}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </form>
    );
  }

  // Light CTA section variant ("Ready to get started?")
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="w-full max-w-[940px] mx-auto"
      aria-label="Free Trial Registration Form"
    >
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_210px] items-start">
        <div className="text-left">
          <label
            htmlFor={`${formIdPrefix}-name`}
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Name <span className="text-red-500">*</span>
          </label>
          <input
            id={`${formIdPrefix}-name`}
            type="text"
            placeholder="Name"
            required
            aria-required="true"
            {...register("name")}
            className="h-[44px] w-full rounded border border-slate-300 bg-white px-3.5 text-sm text-brand-charcoal placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="text-left">
          <label
            htmlFor={`${formIdPrefix}-email`}
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            id={`${formIdPrefix}-email`}
            type="email"
            placeholder="Email Address"
            required
            {...register("email")}
            className="h-[44px] w-full rounded border border-slate-300 bg-white px-3.5 text-sm text-brand-charcoal placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="text-left">
          <label
            htmlFor={`${formIdPrefix}-company`}
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Company Name <span className="text-red-500">*</span>
          </label>
          <input
            id={`${formIdPrefix}-company`}
            type="text"
            placeholder="Company Name"
            required
            aria-required="true"
            {...register("companyName")}
            className="h-[44px] w-full rounded border border-slate-300 bg-white px-3.5 text-sm text-brand-charcoal placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
          />
          {errors.companyName && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.companyName.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-[44px] w-full sm:mt-[22px] items-center justify-center gap-2 rounded-full bg-[#087CC1] px-7 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#10243D] hover:shadow-md disabled:opacity-70"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Start Free Trial
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-5 mx-auto max-w-xl flex items-start gap-2.5 rounded-md border px-4 py-3 text-left text-sm",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          )}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </form>
  );
}
