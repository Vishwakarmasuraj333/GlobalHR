import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { RegisterShell } from "@/components/auth/RegisterShell";

export const metadata: Metadata = {
  title: "Sign Up — 14-Day Free Trial",
  description:
    "Create your Global HR account and launch your free 14-day trial workspace. No credit card required.",
};

export default function RegisterPage() {
  return (
    <RegisterShell
      type="STANDARD"
      title="Create Your Account"
      subtitle="No credit card required. Your organisation workspace is provisioned automatically after submission."
    >
      <RegistrationForm type="STANDARD" />
    </RegisterShell>
  );
}
