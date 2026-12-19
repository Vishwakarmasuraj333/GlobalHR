import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Route,
  Lock,
  Headphones,
  Clock,
  ShieldCheck,
  ArrowRight,
  Building2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  title: "Contact Us Today — Reach Global HR",
  description:
    "Contact the Global HR team for product walkthroughs, pricing quotes, free data migration enquiries, partner registrations, and support.",
};

interface ContactFeature {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const CONTACT_FEATURES: ContactFeature[] = [
  {
    id: "your-hr",
    title: "Your HR, your way",
    description: "The perfect fit for your growing organization.",
    icon: Route,
  },
  {
    id: "secure-reliable",
    title: "Secure and reliable",
    description:
      "Gain total peace of mind with a single, secure storage place for all your HR documents.",
    icon: Lock,
  },
  {
    id: "excellent-support",
    title: "Excellent Support",
    description:
      "Align objectives and nurture talent to unlock the potential within your organization.",
    icon: Headphones,
  },
];

const ECOSYSTEM_LINKS = [
  { label: "Register as Vendor", href: "/register/vendor" },
  { label: "Register as Support", href: "/register/support" },
  { label: "Register as Partner", href: "/register/partner" },
];

export default function ContactPage() {
  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO BANNER — Matching globalhruk.com/contact tablet & desk theme */}
      <section
        aria-labelledby="contact-hero-heading"
        className="relative w-full overflow-hidden bg-[#5D5A54] text-white min-h-[280px] sm:min-h-[340px] lg:min-h-[380px] flex items-center"
      >
        <Image
          src="/images/contact-hero.jpg"
          alt="Minimalist office desk with a tablet showing a contact form layout"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Soft gradient overlay so white headline is crisp and high-contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/55 md:bg-gradient-to-r md:from-[#1F2428]/78 md:via-[#2C3136]/52 md:to-black/15"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1170px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-xl text-center md:text-left">
            <span className="animate-hero-down inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-white/95 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Reach Us
            </span>

            <h1
              id="contact-hero-heading"
              className="animate-hero-up anim-delay-1 mt-4 font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.15] drop-shadow-sm"
            >
              Contact Us Today
            </h1>

            <p className="animate-hero-up anim-delay-2 mt-3 text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed drop-shadow-sm">
              Have a question about Global HR, our 14-day free trial, or a
              tailored walkthrough? Send us a message and our specialists will
              get back to you promptly.
            </p>
          </div>
        </div>
      </section>

      {/* 2. MAIN CONTACT SECTION — 3 Brand Pillars + Real Working Form */}
      <section
        aria-labelledby="contact-main-heading"
        className="w-full bg-brand-surface py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-10 sm:mb-12">
            <h2
              id="contact-main-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              Contact Us Today
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Fill out the form below — every enquiry is validated securely and
              routed straight to our HR team.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
            {/* Left Column: 3 Signature Pillars + Support & Ecosystem Cards */}
            <ScrollReveal direction="left" className="lg:col-span-5 space-y-4">
              {CONTACT_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-blue/45 hover:shadow-card"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue-light text-brand-dark transition-colors duration-200 group-hover:bg-brand-dark group-hover:text-white">
                      <Icon
                        className="h-5 w-5"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading text-base font-bold text-brand-charcoal">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Support Hours & Ecosystem Card */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-brand-charcoal">
                      Business Hours
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                      Monday – Friday, 9:00 AM – 5:00 PM (UK Support Desk)
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-brand-charcoal mb-2.5">
                    <Building2
                      className="h-4 w-4 text-brand-blue"
                      aria-hidden="true"
                    />
                    Ecosystem Registrations
                  </div>
                  <ul className="space-y-2">
                    {ECOSYSTEM_LINKS.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-dark hover:text-brand-blue transition-colors"
                        >
                          <span>{link.label}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Security Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-brand-blue-light/65 p-4 text-xs leading-relaxed text-slate-700">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-dark"
                  aria-hidden="true"
                />
                <span>
                  Protected by server-side Zod validation, anti-spam honeypot
                  filtering, rate limiting, and audit logging.
                </span>
              </div>
            </ScrollReveal>

            {/* Right Column: Real Interactive Contact Form Card */}
            <ScrollReveal direction="right" delay={140} className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated">
              <div className="mb-6 border-b border-slate-100 pb-4">
                <h3 className="font-heading text-lg sm:text-xl font-bold text-brand-charcoal">
                  Send Us a Message
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Share your requirements and our team will respond with tailored
                  guidance.
                </p>
              </div>
              <ContactForm />
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
