"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Mail,
  Phone,
  Globe,
  FileText,
  MessageSquare,
  Send,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validations/schemas";

const MAX_MESSAGE_LENGTH = 4000;

export function ContactForm() {
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      companyWebsite: "",
      company: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const messageValue = watch("message") ?? "";

  async function onSubmit(values: ContactInput) {
    setFeedback(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          message:
            data.error ?? "Unable to send message. Please check your details and try again.",
        });
        return;
      }
      setFeedback({
        type: "success",
        message:
          data.message ??
          "Thank you for contacting Global HR. Our team will respond shortly.",
      });
      reset();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  }

  const inputBaseClass = (hasError: boolean) =>
    `w-full h-11 rounded-lg border bg-white pl-10 pr-3.5 text-sm text-brand-charcoal placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-2 ${
      hasError
        ? "border-red-400 bg-red-50/30 hover:border-red-500 focus:border-red-500 focus:ring-red-200"
        : "border-slate-300 hover:border-brand-blue/70 hover:bg-slate-50/50 focus:border-brand-blue focus:bg-white focus:ring-brand-blue/20"
    }`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Hidden anti-spam honeypot field — MUST stay empty and named "website" */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      {/* Success Banner */}
      {feedback?.type === "success" && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold">Message Sent Successfully</p>
              <p className="mt-0.5 text-xs sm:text-sm text-emerald-800">
                {feedback.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 self-start sm:self-center rounded-full border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error Banner */}
      {feedback?.type === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
        >
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">Submission Failed</p>
            <p className="mt-0.5 text-xs sm:text-sm text-red-800">
              {feedback.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 text-xs font-semibold text-red-700 hover:text-red-900 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Name */}
      <div>
        <label
          htmlFor="contact-fullName"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Name <span className="text-red-500">*</span>
        </label>
        <div className="relative group">
          <User
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-blue"
            aria-hidden="true"
          />
          <input
            id="contact-fullName"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.fullName)}
            className={inputBaseClass(Boolean(errors.fullName))}
            {...register("fullName")}
          />
        </div>
        {errors.fullName && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {errors.fullName.message}
          </p>
        )}
      </div>

      {/* Email & Contact Number */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Email <span className="text-red-500">*</span>
          </label>
          <div className="relative group">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-blue"
              aria-hidden="true"
            />
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={Boolean(errors.email)}
              className={inputBaseClass(Boolean(errors.email))}
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Contact Number{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <div className="relative group">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-blue"
              aria-hidden="true"
            />
            <input
              id="contact-phone"
              type="tel"
              autoComplete="tel"
              placeholder="Enter contact number"
              aria-invalid={Boolean(errors.phone)}
              className={inputBaseClass(Boolean(errors.phone))}
              {...register("phone")}
            />
          </div>
          {errors.phone && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      {/* Website & Subject */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-companyWebsite"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Website{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <div className="relative group">
            <Globe
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-blue"
              aria-hidden="true"
            />
            <input
              id="contact-companyWebsite"
              type="url"
              autoComplete="url"
              placeholder="https://yourcompany.com"
              aria-invalid={Boolean(errors.companyWebsite)}
              className={inputBaseClass(Boolean(errors.companyWebsite))}
              {...register("companyWebsite")}
            />
          </div>
          {errors.companyWebsite && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.companyWebsite.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Subject <span className="text-red-500">*</span>
          </label>
          <div className="relative group">
            <FileText
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand-blue"
              aria-hidden="true"
            />
            <input
              id="contact-subject"
              type="text"
              placeholder="Product enquiry, pricing, support..."
              aria-invalid={Boolean(errors.subject)}
              className={inputBaseClass(Boolean(errors.subject))}
              {...register("subject")}
            />
          </div>
          {errors.subject && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.subject.message}
            </p>
          )}
        </div>
      </div>

      {/* Message */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="contact-message"
            className="text-xs font-semibold text-slate-700"
          >
            Message <span className="text-red-500">*</span>
          </label>
          <span
            className={`text-[11px] tabular-nums ${
              messageValue.length > MAX_MESSAGE_LENGTH
                ? "font-semibold text-red-600"
                : "text-slate-400"
            }`}
          >
            {messageValue.length} / {MAX_MESSAGE_LENGTH.toLocaleString()}
          </span>
        </div>
        <div className="relative group">
          <MessageSquare
            className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-brand-blue"
            aria-hidden="true"
          />
          <textarea
            id="contact-message"
            rows={5}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Tell us about your team size, HR goals, or how we can help..."
            aria-invalid={Boolean(errors.message)}
            className={`w-full resize-y rounded-lg border bg-white pl-10 pr-3.5 py-3 text-sm text-brand-charcoal placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-2 ${
              errors.message
                ? "border-red-400 bg-red-50/30 hover:border-red-500 focus:border-red-500 focus:ring-red-200"
                : "border-slate-300 hover:border-brand-blue/70 hover:bg-slate-50/50 focus:border-brand-blue focus:bg-white focus:ring-brand-blue/20"
            }`}
            {...register("message")}
          />
        </div>
        {errors.message && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>

      {/* Submit Pill Button */}
      <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full sm:w-auto min-w-[160px] items-center justify-center gap-2 rounded-full bg-brand-dark px-8 text-sm font-semibold text-white shadow-md shadow-brand-dark/20 transition-all duration-150 hover:-translate-y-0.5 hover:bg-brand-dark-hover hover:shadow-lg disabled:pointer-events-none disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </>
          )}
        </button>

        <p className="text-[11px] text-slate-500 text-center sm:text-right">
          Fields marked with <span className="text-red-500">*</span> are required.
        </p>
      </div>
    </form>
  );
}
