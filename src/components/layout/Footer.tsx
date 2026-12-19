"use client";

import Link from "next/link";
import { ChevronUp, Facebook, Linkedin, Twitter } from "lucide-react";
import { siteConfig } from "@/config/site";
import { TrialForm } from "@/components/forms/TrialForm";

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
    <footer className="w-full bg-brand-charcoal text-slate-300 mt-auto">
      <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: About Us + Socials */}
          <div className="text-center lg:text-center">
            <h3 className="text-sm font-semibold text-white mb-4">About Us</h3>
            <p className="text-xs leading-relaxed text-slate-300/90 max-w-xs mx-auto">
              {siteConfig.companyAbout}
            </p>

            <h4 className="mt-7 mb-3 text-sm font-semibold text-white">
              Connect With Us
            </h4>
            <div className="flex items-center justify-center gap-2.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Global HR on Facebook"
                className="flex h-7 w-7 items-center justify-center rounded-sm bg-white/15 text-slate-300 hover:bg-brand-blue hover:text-white transition-colors"
              >
                <Facebook className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Global HR on Twitter"
                className="flex h-7 w-7 items-center justify-center rounded-sm bg-white/15 text-slate-300 hover:bg-brand-blue hover:text-white transition-colors"
              >
                <Twitter className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Global HR on LinkedIn"
                className="flex h-7 w-7 items-center justify-center rounded-sm bg-white/15 text-slate-300 hover:bg-brand-blue hover:text-white transition-colors"
              >
                <Linkedin className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="text-center">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="divide-y divide-white/10 text-xs">
              {siteConfig.footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2 text-brand-orange/90 hover:text-brand-blue transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Free Trial Sign Up */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 text-center">
              Free Trial Sign Up
            </h3>
            <TrialForm variant="footer" sourceForm="footer" />
          </div>

          {/* Column 4: Application + Partner With Us */}
          <div className="text-center">
            <h3 className="text-sm font-semibold text-white mb-4">Application</h3>
            <ul className="divide-y divide-white/10 text-xs">
              {siteConfig.footerApplicationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2 text-brand-orange/90 hover:text-brand-blue transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-7 mb-3 text-sm font-semibold text-white">
              Partner With Us
            </h3>
            <ul className="divide-y divide-white/10 text-xs">
              {siteConfig.footerPartnerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block py-2 text-brand-orange/90 hover:text-brand-blue transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="relative border-t border-white/10 bg-brand-charcoal-deep py-4 px-4 text-center">
        <p className="text-[11px] text-slate-400">
          © {siteConfig.copyrightYear} {siteConfig.name} - All Rights Reserved
        </p>
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="absolute right-4 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-sm bg-black/40 text-slate-300 hover:bg-brand-blue hover:text-white transition-colors"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
      </div>
    </footer>
  );
}
