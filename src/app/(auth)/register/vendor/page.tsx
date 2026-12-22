import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { RegisterShell } from "@/components/auth/RegisterShell";

export const metadata: Metadata = {
  title: "Register as Vendor",
  description: "Apply to join the Global HR vendor marketplace.",
};

export default function VendorRegisterPage() {
  return (
    <RegisterShell
      type="VENDOR"
      title="Register as Vendor"
      subtitle="Submit your business profile to offer HR products and services within the Global HR ecosystem."
    >
      <RegistrationForm type="VENDOR" />
    </RegisterShell>
  );
}
