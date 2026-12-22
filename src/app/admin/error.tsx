"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[admin/error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] p-6 dark:bg-[#0B1220]">
      <div
        role="alert"
        className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-card dark:border-red-500/40 dark:bg-[#172338]"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
          Admin Console Error
        </h2>
        <p className="mt-2 text-sm text-[#64748B] dark:text-[#A7B4C8]">
          Unable to load live platform administration data right now. Please retry or check database connectivity.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2563EB] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center rounded-full border border-[#E2E8F0] px-5 text-xs font-semibold text-[#172033] hover:bg-[#F5F7FB] transition-colors dark:border-[#334155] dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]"
          >
            Account Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
