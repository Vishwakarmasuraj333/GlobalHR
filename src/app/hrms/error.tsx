"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function HrmsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[hrms/error]", error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-card dark:border-red-500/40 dark:bg-[#172338]"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
        Unable to load HRMS module
      </h2>
      <p className="mt-2 text-sm text-[#64748B] dark:text-[#A7B4C8]">
        We hit an unexpected error loading live workspace data. No records were modified.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2563EB] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
        <Link
          href="/hrms"
          className="inline-flex h-10 items-center rounded-full border border-[#E2E8F0] px-5 text-xs font-semibold text-[#172033] hover:bg-[#F5F7FB] transition-colors dark:border-[#334155] dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]"
        >
          Back to HRMS Overview
        </Link>
      </div>
    </div>
  );
}
