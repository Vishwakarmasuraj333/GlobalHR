import Image from "next/image";
import { TrialForm } from "@/components/forms/TrialForm";

export function HeroSection() {
  return (
    <section
      className="relative w-full overflow-hidden min-h-[600px] sm:min-h-[660px] lg:min-h-[720px] flex items-center"
      aria-labelledby="hero-heading"
    >
      {/* Background photograph of laptop & HR software on warm wooden desk */}
      <Image
        src="/images/hero-bg.jpg"
        alt="Laptop displaying Global HR dashboard on a wooden office desk"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Dark transparent overlay matching original screenshot */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/55"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1170px] px-4 sm:px-6 lg:px-8 py-24 sm:py-28 lg:py-32 text-center">
        <h1
          id="hero-heading"
          className="animate-hero-down font-heading text-3xl sm:text-4xl lg:text-[46px] font-medium tracking-tight text-white leading-[1.2] drop-shadow-md"
        >
          Make HR Process Quick, Easy and Simple.
        </h1>

        <p className="animate-hero-up anim-delay-1 mt-4 text-base sm:text-lg font-normal text-white/95 drop-shadow">
          HR Software for companies where people matter
        </p>

        <div className="animate-hero-up anim-delay-2 mt-10 sm:mt-12">
          <TrialForm variant="hero" sourceForm="hero" />
        </div>
      </div>
    </section>
  );
}
