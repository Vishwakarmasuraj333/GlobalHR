"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({
  className,
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const { isDark, toggleTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const activeDark = mounted ? isDark : false;
  const label = activeDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:border-blue-500/40 hover:bg-slate-50 hover:text-corp-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-[#334155] dark:bg-[#172338] dark:text-[#A7B4C8] dark:hover:border-sky-400/50 dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]",
        showLabel ? "px-3 text-xs font-semibold" : "w-9",
        className
      )}
    >
      {activeDark ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-200" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-200" aria-hidden="true" />
      )}
      {showLabel && <span>{activeDark ? "Light Mode" : "Dark Mode"}</span>}
    </button>
  );
}
