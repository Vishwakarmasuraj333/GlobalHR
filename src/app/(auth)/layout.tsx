import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#081526]">
      <Header />
      <main
        id="main-content"
        className="relative flex-1 flex items-center justify-center px-4 py-14 sm:py-20 overflow-hidden"
      >
        {/* Animated corporate background photo */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src="/images/powerful-bg.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center animate-auth-bg-drift"
          />

          {/* Layered executive navy gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#071526]/85 via-[#0E2B4A]/72 to-[#081A2E]/88" />

          {/* Subtle architectural dot/grid texture */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #93c5fd 1px, transparent 1px), linear-gradient(to bottom, #93c5fd 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />

          {/* Ambient drifting blue glow orbs */}
          <div className="animate-auth-orb-a absolute -top-24 -left-24 h-80 w-80 sm:h-[420px] sm:w-[420px] rounded-full bg-[#087CC1]/30 blur-[90px]" />
          <div className="animate-auth-orb-b absolute -bottom-28 -right-24 h-80 w-80 sm:h-[440px] sm:w-[440px] rounded-full bg-[#21A5E5]/25 blur-[100px]" />
        </div>

        {/* Elevated foreground auth card */}
        <div className="relative z-10 w-full flex justify-center animate-auth-card-in">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
