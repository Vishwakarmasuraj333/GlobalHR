"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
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
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error ?? "Request failed." });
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
        Forgot Password
      </h1>
      <p className="mt-1.5 text-xs text-slate-600 mb-6">
        Enter your account email and we&apos;ll send a secure reset link if an account exists.
      </p>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
        />
        {feedback && <Toast type={feedback.type} message={feedback.message} />}
        <Button type="submit" variant="darkBlue" className="w-full" isLoading={loading}>
          Send Reset Link
        </Button>
      </form>
      <p className="mt-5 text-center text-xs">
        <Link href="/login" className="text-brand-dark font-semibold hover:text-brand-blue">
          ← Back to Login
        </Link>
      </p>
    </div>
  );
}
