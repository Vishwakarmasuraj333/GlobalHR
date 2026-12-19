import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/forms/LoginForm";
import { Loader } from "@/components/ui/Loader";

export const metadata: Metadata = {
  title: "Web Login",
  description: "Sign in to your Global HR workspace, partner portal, or admin console.",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
      <div className="text-center mb-6">
        <Image
          src="/images/global-hr-logo.png"
          alt="Global HR"
          width={150}
          height={62}
          className="h-14 w-auto mx-auto object-contain"
        />
        <h1 className="mt-4 font-heading text-2xl font-bold text-brand-charcoal">
          Web Login
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Access your Global HR account securely
        </p>
      </div>
      <Suspense fallback={<Loader label="Loading login form..." />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
