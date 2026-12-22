import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "orange" | "darkBlue" | "primaryBlue" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  pill?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "darkBlue",
      size = "md",
      isLoading = false,
      pill = true,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      orange:
        "bg-[#F59E0B] text-white hover:bg-[#D98206] shadow-sm focus-visible:ring-[#F59E0B]",
      darkBlue:
        "bg-[#0B1F3A] text-white hover:bg-[#102B4E] shadow-sm focus-visible:ring-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8]",
      primaryBlue:
        "bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm focus-visible:ring-[#2563EB]",
      outline:
        "border border-slate-300 bg-white text-[#172033] hover:bg-slate-50 dark:border-[#334155] dark:bg-[#172338] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]",
      ghost:
        "bg-transparent text-[#172033] hover:bg-slate-100 dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]",
      danger:
        "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-4 text-xs",
      md: "h-11 px-6 text-sm",
      lg: "h-12 px-8 text-base",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99] whitespace-nowrap",
          pill ? "rounded-full" : "rounded-lg",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
