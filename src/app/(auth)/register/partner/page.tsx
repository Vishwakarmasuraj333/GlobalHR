import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";

export const metadata: Metadata = {
  title: "Register as Partner",
  description: "Apply to become an authorised Global HR channel or implementation partner.",
};

export default function PartnerRegisterPage() {
  return (
    <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          Partner With Us
        </p>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal">
          Register as Partner
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Receive a unique Global HR partner code and gain access to the Partner Home portal upon approval.
        </p>
      </div>
      <RegistrationForm type="PARTNER" />
    </div>
  );
}
