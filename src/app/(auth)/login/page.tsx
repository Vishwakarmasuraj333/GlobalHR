import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/forms/LoginForm";
import { Loader } from "@/components/ui/Loader";

export const metadata: Metadata = {
  title: "Web Login",
  description: "Sign in to your Global HR workspace, partner portal, or admin console.",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-md rounded-2xl border border-white/60 bg-white/95 p-7 sm:p-9 shadow-[0_24px_70px_-16px_rgba(0,0,0,0.55)] backdrop-blur-xl dark:border-[#334155] dark:bg-[#172338]/95">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="brand-logo-plate inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 shadow-sm ring-1 ring-slate-200/80">
          <Image
            src="/images/global-hr-logo.png"
            alt="Global HR"
            width={150}
            height={62}
            priority
            className="h-12 w-auto mx-auto object-contain"
          />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#087CC1] dark:border-[#38BDF8]/40 dark:bg-[#2563EB]/20 dark:text-[#38BDF8]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Secure Access
        </div>
        <h1 className="mt-2.5 font-heading text-2xl font-bold text-[#0B1F3A] dark:text-[#F8FAFC]">
          Web Login
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-[#A7B4C8]">
          Access your Global HR account securely
        </p>
      </div>
      <Suspense fallback={<Loader label="Loading login form..." />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
