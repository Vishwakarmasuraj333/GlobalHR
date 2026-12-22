"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#172033] hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-[#334155] dark:bg-[#172338] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <>
          <div
            className="animate-fade-in fixed inset-0 z-50 bg-[#0B1220]/60 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            className="animate-drawer-in fixed right-0 top-0 z-50 flex h-dvh w-80 max-w-[86vw] flex-col bg-white shadow-2xl border-l border-slate-200 dark:bg-[#111C2E] dark:border-[#334155]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-[#334155]">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md dark:bg-white dark:px-2 dark:py-1"
              >
                <Image
                  src="/images/global-hr-logo.png"
                  alt="Global HR"
                  width={108}
                  height={34}
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors dark:text-[#A7B4C8] dark:hover:bg-[#1E293B] dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-1">
                {siteConfig.headerNav.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-blue-50 text-[#2563EB] font-semibold dark:bg-[#2563EB]/20 dark:text-[#38BDF8]"
                            : "text-[#172033] hover:bg-slate-100 dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]"
                        )}
                      >
                        <span>{item.label}</span>
                        {isActive && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-[#334155]">
                <div className="mb-4 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A7B4C8]">
                    Appearance
                  </span>
                  <ThemeToggle showLabel />
                </div>

                <div className="space-y-2.5">
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="flex h-11 w-full items-center justify-center rounded-full bg-[#2563EB] text-sm font-semibold text-white hover:bg-[#102B4E] transition-colors shadow-sm"
                  >
                    Start Free Trial
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="flex h-11 w-full items-center justify-center rounded-full border border-[#0B1F3A] text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors dark:border-[#38BDF8]/60 dark:text-[#38BDF8] dark:hover:bg-[#1E293B]"
                  >
                    Web Login
                  </Link>
                </div>
              </div>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
