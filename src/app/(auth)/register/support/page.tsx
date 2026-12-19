import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";

export const metadata: Metadata = {
  title: "Register as Support",
  description: "Join Global HR as a certified support specialist.",
};

export default function SupportRegisterPage() {
  return (
    <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          Support Programme
        </p>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal">
          Register as Support
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Apply for a support specialist account to assist Global HR customers with onboarding and enquiries.
        </p>
      </div>
      <RegistrationForm type="SUPPORT" />
    </div>
  );
}
