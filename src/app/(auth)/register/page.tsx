import type { Metadata } from "next";
import Link from "next/link";
import { RegistrationForm } from "@/components/forms/RegistrationForm";

export const metadata: Metadata = {
  title: "Sign Up — 14-Day Free Trial",
  description:
    "Create your Global HR account and launch your free 14-day trial workspace. No credit card required.",
};

export default function RegisterPage() {
  return (
    <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          14-Day Free Trial
        </p>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal">
          Create Your Global HR Account
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          No credit card, no hassle. Your organisation workspace is provisioned instantly.
        </p>
      </div>

      <RegistrationForm type="STANDARD" />

      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap justify-center gap-4 text-xs text-slate-500">
        <Link href="/register/vendor" className="hover:text-brand-blue">
          Register as Vendor
        </Link>
        <Link href="/register/support" className="hover:text-brand-blue">
          Register as Support
        </Link>
        <Link href="/register/partner" className="hover:text-brand-blue">
          Register as Partner
        </Link>
      </div>
    </div>
  );
}
