"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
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
        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-brand-charcoal hover:bg-slate-100 transition-colors"
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            className="fixed right-0 top-0 z-50 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <span className="font-heading text-sm font-bold text-brand-dark">
                Global HR
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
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
                        className={cn(
                          "block rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-brand-blue-light text-brand-dark font-semibold"
                            : "text-brand-charcoal hover:bg-slate-100"
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 border-t border-slate-200 pt-5 space-y-2.5">
                <Link
                  href="/register"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-brand-orange text-sm font-semibold text-white hover:bg-brand-orange-hover transition-colors"
                >
                  Start Free Trial
                </Link>
                <Link
                  href="/login"
                  className="flex h-11 w-full items-center justify-center rounded-full border border-brand-dark text-sm font-semibold text-brand-dark hover:bg-slate-50 transition-colors"
                >
                  Web Login
                </Link>
              </div>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
