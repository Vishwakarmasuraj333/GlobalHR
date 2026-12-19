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
        "bg-brand-orange text-white hover:bg-brand-orange-hover shadow-sm focus-visible:ring-brand-orange",
      darkBlue:
        "bg-brand-dark text-white hover:bg-brand-dark-hover shadow-sm focus-visible:ring-brand-dark",
      primaryBlue:
        "bg-brand-blue text-white hover:bg-brand-blue-hover shadow-sm focus-visible:ring-brand-blue",
      outline:
        "border border-slate-300 bg-white text-brand-charcoal hover:bg-slate-50",
      ghost:
        "bg-transparent text-brand-charcoal hover:bg-slate-100",
      danger:
        "bg-red-600 text-white hover:bg-red-700",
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
          pill ? "rounded-full" : "rounded-md",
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
