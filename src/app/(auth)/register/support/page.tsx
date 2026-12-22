import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { RegisterShell } from "@/components/auth/RegisterShell";

export const metadata: Metadata = {
  title: "Register as Support",
  description: "Join Global HR as a certified support specialist.",
};

export default function SupportRegisterPage() {
  return (
    <RegisterShell
      type="SUPPORT"
      title="Register as Support"
      subtitle="Apply for a support specialist account to assist Global HR customers with onboarding and enquiries."
    >
      <RegistrationForm type="SUPPORT" />
    </RegisterShell>
  );
}
