import { TrialForm } from "@/components/forms/TrialForm";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function TrialSection() {
  return (
    <section
      className="w-full bg-[#F5F7FB] py-24 sm:py-28 lg:py-32 transition-colors duration-200 dark:bg-[#0B1220]"
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8 text-center">
        <ScrollReveal direction="down">
          <h2
            id="cta-heading"
            className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] dark:text-[#F8FAFC]"
          >
            Ready to get started?
          </h2>
          <p className="mt-2.5 text-sm text-[#64748B] dark:text-[#A7B4C8] max-w-xl mx-auto">
            Try our free 14 day trial and see if our product is right for your
            business. No credit card, no hassle!
          </p>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={120} className="mt-12">
          <TrialForm variant="light" sourceForm="cta_section" />
        </ScrollReveal>
      </div>
    </section>
  );
}
