"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { PageScrollProgress } from "@/components/layout/PageScrollProgress";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="animate-header-in sticky top-0 z-40 w-full bg-white/95 border-b border-slate-200/80 shadow-header backdrop-blur-md transition-colors duration-200 dark:bg-[#111C2E]/95 dark:border-[#334155]">
      <div className="mx-auto flex h-[74px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Global HR Logo */}
        <Link
          href="/"
          className="group flex items-center shrink-0 rounded-lg transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-offset-4 dark:bg-white dark:px-2 dark:py-1"
          aria-label="Global HR Home"
        >
          <Image
            src="/images/global-hr-logo.png"
            alt="Global HR — Progress Starts Inside"
            width={165}
            height={68}
            priority
            className="h-[46px] w-auto sm:h-[50px] object-contain dark:h-[36px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {siteConfig.headerNav.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "nav-link-animated text-[13.5px] font-medium transition-colors duration-200 whitespace-nowrap",
                  isActive
                    ? "text-[#2563EB] font-semibold dark:text-[#38BDF8]"
                    : "text-[#172033] hover:text-[#2563EB] dark:text-[#E2E8F0] dark:hover:text-[#38BDF8]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <span className="h-5 w-px bg-slate-200 dark:bg-[#334155]" aria-hidden="true" />
          <ThemeToggle />
        </nav>

        {/* Mobile Actions: Theme Toggle + Hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <MobileNavigation />
        </div>
      </div>
      <PageScrollProgress />
    </header>
  );
}
