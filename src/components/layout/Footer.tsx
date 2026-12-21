"use client";

import Link from "next/link";
import { ChevronUp, Facebook, Linkedin, Twitter } from "lucide-react";
import { siteConfig } from "@/config/site";
import { TrialForm } from "@/components/forms/TrialForm";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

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
    <footer className="w-full bg-brand-charcoal text-slate-200 mt-auto">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: About Us + Socials */}
          <ScrollReveal direction="up" delay={0} className="text-center lg:text-left">
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white mb-4">
              About Us
            </h3>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200/95 max-w-xs mx-auto lg:mx-0">
              {siteConfig.companyAbout}
            </p>

            <h4 className="mt-8 mb-3.5 text-base font-bold tracking-wide text-white">
              Connect With Us
            </h4>
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Global HR on Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-white/15 text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-blue hover:text-white"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Global HR on Twitter"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-white/15 text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-blue hover:text-white"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Global HR on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-white/15 text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-blue hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </ScrollReveal>

          {/* Column 2: Quick Links */}
          <ScrollReveal direction="up" delay={90} className="text-center lg:text-left">
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white mb-4">
              Quick Links
            </h3>
            <ul className="divide-y divide-white/10 text-sm sm:text-[15px]">
              {siteConfig.footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2.5 font-medium text-brand-orange transition-all duration-150 hover:translate-x-1 hover:text-brand-blue"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          {/* Column 3: Free Trial Sign Up */}
          <ScrollReveal direction="up" delay={180}>
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white mb-4 text-center lg:text-left">
              Free Trial Sign Up
            </h3>
            <TrialForm variant="footer" sourceForm="footer" />
          </ScrollReveal>

          {/* Column 4: Application + Partner With Us */}
          <ScrollReveal direction="up" delay={260} className="text-center lg:text-left">
            <h3 className="text-base sm:text-[17px] font-bold tracking-wide text-white mb-4">
              Application
            </h3>
            <ul className="divide-y divide-white/10 text-sm sm:text-[15px]">
              {siteConfig.footerApplicationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2.5 font-medium text-brand-orange transition-all duration-150 hover:translate-x-1 hover:text-brand-blue"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 mb-3.5 text-base font-bold tracking-wide text-white">
              Partner With Us
            </h3>
            <ul className="divide-y divide-white/10 text-sm sm:text-[15px]">
              {siteConfig.footerPartnerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2.5 font-medium text-brand-orange transition-all duration-150 hover:translate-x-1 hover:text-brand-blue"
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
      <div className="relative border-t border-white/10 bg-brand-charcoal-deep py-5 px-4 text-center">
        <p className="text-xs sm:text-sm font-medium text-slate-300">
          © {siteConfig.copyrightYear} {siteConfig.name} - All Rights Reserved
        </p>
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="absolute right-4 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md bg-black/40 text-slate-200 hover:bg-brand-blue hover:text-white transition-all duration-200 hover:-translate-y-[55%]"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      </div>
    </footer>
  );
}
