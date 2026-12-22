"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronUp, Facebook, Linkedin, Twitter } from "lucide-react";
import { siteConfig } from "@/config/site";
import { TrialForm } from "@/components/forms/TrialForm";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    ariaLabel: "Global HR on Facebook",
    icon: Facebook,
    className:
      "bg-[#1877F2]/15 border-[#1877F2]/40 text-[#5BA3FF] hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white hover:shadow-[0_8px_22px_-6px_rgba(24,119,242,0.85)]",
  },
  {
    name: "Twitter",
    href: "https://twitter.com",
    ariaLabel: "Global HR on Twitter",
    icon: Twitter,
    className:
      "bg-[#1DA1F2]/15 border-[#1DA1F2]/40 text-[#56C2F0] hover:bg-[#1DA1F2] hover:border-[#1DA1F2] hover:text-white hover:shadow-[0_8px_22px_-6px_rgba(29,161,242,0.85)]",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    ariaLabel: "Global HR on LinkedIn",
    icon: Linkedin,
    className:
      "bg-[#0A66C2]/15 border-[#0A66C2]/40 text-[#6CB4F5] hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white hover:shadow-[0_8px_22px_-6px_rgba(10,102,194,0.85)]",
  },
];

export function Footer() {
  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="w-full bg-brand-charcoal text-slate-200 mt-auto border-t border-white/10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand + About Us + Socials */}
          <ScrollReveal direction="up" delay={0} className="text-center lg:text-left">
            <Link
              href="/"
              aria-label="Global HR Home"
              className="brand-logo-plate inline-flex items-center rounded-lg bg-white px-3.5 py-2 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 mb-5"
            >
              <Image
                src="/images/global-hr-logo.png"
                alt="Global HR"
                width={136}
                height={42}
                className="h-9 w-auto object-contain"
              />
            </Link>

            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white">
              About Us
            </h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-[#087CC1] mx-auto lg:mx-0" />
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200/95 max-w-xs mx-auto lg:mx-0">
              {siteConfig.companyAbout}
            </p>

            <h4 className="mt-8 text-base font-bold tracking-wide text-white">
              Connect With Us
            </h4>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-[#087CC1] mx-auto lg:mx-0" />
            <div className="flex items-center justify-center lg:justify-start gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.ariaLabel}
                    title={social.name}
                    className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-all duration-200 hover:-translate-y-1 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#56C2F0] ${social.className}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Column 2: Quick Links */}
          <ScrollReveal direction="up" delay={90} className="text-center lg:text-left">
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white">
              Quick Links
            </h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-[#087CC1] mx-auto lg:mx-0" />
            <ul className="divide-y divide-white/10 text-sm sm:text-[15px]">
              {siteConfig.footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2.5 font-medium text-[#56C2F0] transition-all duration-150 hover:translate-x-1 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          {/* Column 3: Free Trial Sign Up */}
          <ScrollReveal direction="up" delay={180}>
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white text-center lg:text-left">
              Free Trial Sign Up
            </h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-[#087CC1] mx-auto lg:mx-0" />
            <TrialForm variant="footer" sourceForm="footer" />
          </ScrollReveal>

          {/* Column 4: Application + Partner With Us */}
          <ScrollReveal direction="up" delay={260} className="text-center lg:text-left">
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white">
              Application
            </h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-[#087CC1] mx-auto lg:mx-0" />
            <ul className="divide-y divide-white/10 text-sm sm:text-[15px]">
              {siteConfig.footerApplicationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2.5 font-medium text-[#56C2F0] transition-all duration-150 hover:translate-x-1 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 text-base font-bold tracking-wide text-white">
              Partner With Us
            </h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-[#087CC1] mx-auto lg:mx-0" />
            <ul className="divide-y divide-white/10 text-sm sm:text-[15px]">
              {siteConfig.footerPartnerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2.5 font-medium text-[#56C2F0] transition-all duration-150 hover:translate-x-1 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="relative border-t border-white/10 bg-brand-charcoal-deep py-5 pl-4 pr-16 sm:px-4 text-center">
        <p className="text-xs sm:text-sm font-medium text-slate-300">
          © {siteConfig.copyrightYear} {siteConfig.name} - All Rights Reserved
        </p>
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="absolute right-4 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md bg-black/40 text-slate-200 hover:bg-brand-blue hover:text-white transition-all duration-200 hover:-translate-y-[55%] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#56C2F0]"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      </div>
    </footer>
  );
}
