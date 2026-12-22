import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { RegisterShell } from "@/components/auth/RegisterShell";

export const metadata: Metadata = {
  title: "Register as Partner",
  description: "Apply to become an authorised Global HR channel or implementation partner.",
};

export default function PartnerRegisterPage() {
  return (
    <RegisterShell
      type="PARTNER"
      title="Register as Partner"
      subtitle="Receive a unique Global HR partner code and gain access to the Partner Home portal upon approval."
    >
      <RegistrationForm type="PARTNER" />
    </RegisterShell>
  );
}
