"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations/schemas";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const isPartner = searchParams.get("type") === "partner";

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error ?? "Invalid email address or password.");
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : data.redirectTo ?? "/dashboard";

      router.push(target);
      router.refresh();
    } catch {
      setErrorMsg("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {isPartner && (
        <div className="rounded-md bg-brand-blue-light border border-sky-200 px-3.5 py-2 text-xs text-brand-dark font-medium">
          Signing in to the Global HR Partner Portal
        </div>
      )}

      <Input
        label="Email Address"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <div>
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="mt-1.5 text-right">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-brand-dark hover:text-brand-blue"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      {errorMsg && <Toast type="error" message={errorMsg} />}

      <Button
        type="submit"
        variant="darkBlue"
        size="lg"
        className="w-full"
        isLoading={isSubmitting}
      >
        Sign In
      </Button>

      <p className="text-center text-xs text-slate-600 pt-2">
        New to Global HR?{" "}
        <Link
          href={isPartner ? "/register/partner" : "/register"}
          className="font-semibold text-[#087CC1] hover:text-[#10243D] transition-colors"
        >
          {isPartner ? "Register as Partner" : "Start your 14-day free trial"}
        </Link>
      </p>
    </form>
  );
}
