import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";

export const metadata: Metadata = {
  title: "Register as Vendor",
  description: "Apply to join the Global HR vendor marketplace.",
};

export default function VendorRegisterPage() {
  return (
    <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          Vendor Network
        </p>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal">
          Register as Vendor
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Submit your business profile to offer HR products and services within the Global HR ecosystem.
        </p>
      </div>
      <RegistrationForm type="VENDOR" />
    </div>
  );
}
