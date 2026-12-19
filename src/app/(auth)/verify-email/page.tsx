"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Toast } from "@/components/ui/Toast";
import { Loader } from "@/components/ui/Loader";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verifying your email address..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setStatus("error");
          setMessage(data.error ?? "Verification failed or link expired.");
        } else {
          setStatus("success");
          setMessage(data.message ?? "Your email has been verified.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Network error while verifying email.");
      });
  }, [token]);

  return (
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card text-center">
      <h1 className="font-heading text-2xl font-bold text-brand-charcoal mb-4">
        Email Verification
      </h1>
      {status === "loading" ? (
        <Loader label={message} />
      ) : (
        <Toast type={status} message={message} />
      )}
      <div className="mt-6">
        <Link
          href="/login"
          className="inline-flex h-10 items-center justify-center rounded-full bg-brand-dark px-6 text-sm font-semibold text-white hover:bg-brand-dark-hover"
        >
          Go to Web Login
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<Loader />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
