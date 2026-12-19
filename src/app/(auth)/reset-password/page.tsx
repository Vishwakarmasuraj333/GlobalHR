"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { Loader } from "@/components/ui/Loader";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error ?? "Could not reset password.",
        });
      } else {
        setFeedback({ type: "success", message: data.message });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 sm:p-9 shadow-card">
      <h1 className="font-heading text-2xl font-bold text-brand-charcoal">
        Reset Password
      </h1>
      <p className="mt-1.5 text-xs text-slate-600 mb-6">
        Choose a strong new password (min 8 chars with uppercase, lowercase, and a number).
      </p>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="New Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter new password"
        />
        {feedback && <Toast type={feedback.type} message={feedback.message} />}
        <Button
          type="submit"
          variant="darkBlue"
          className="w-full"
          isLoading={loading}
          disabled={!token}
        >
          Update Password
        </Button>
      </form>
      <p className="mt-5 text-center text-xs">
        <Link href="/login" className="text-brand-dark font-semibold hover:text-brand-blue">
          ← Proceed to Login
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Loader />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
