"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { MobileNavigation } from "@/components/layout/MobileNavigation";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/98 border-b border-slate-100 shadow-header backdrop-blur-sm">
      <div className="mx-auto flex h-[74px] max-w-[1170px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Global HR Logo */}
        <Link
          href="/"
          className="flex items-center shrink-0 focus-visible:outline-offset-4"
          aria-label="Global HR Home"
        >
          <Image
            src="/images/global-hr-logo.png"
            alt="Global HR — Progress Starts Inside"
            width={165}
            height={68}
            priority
            className="h-[50px] w-auto sm:h-[54px] object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6 xl:gap-7">
          {siteConfig.headerNav.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap",
                  isActive
                    ? "text-brand-blue font-semibold"
                    : "text-[#333333] hover:text-brand-blue"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger */}
        <MobileNavigation />
      </div>
    </header>
  );
}
