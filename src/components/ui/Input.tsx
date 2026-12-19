import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  theme?: "light" | "dark";
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, theme = "light", id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "block text-xs font-medium mb-1.5",
              theme === "dark" ? "text-slate-300" : "text-slate-600"
            )}
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            "w-full h-11 px-3.5 text-sm rounded transition-colors duration-150 focus:outline-none focus:ring-2",
            theme === "dark"
              ? "bg-transparent border border-slate-500 text-white placeholder:text-slate-400 focus:border-brand-blue focus:ring-brand-blue/40"
              : "bg-white border border-slate-300 text-brand-charcoal placeholder:text-slate-400 focus:border-brand-blue focus:ring-brand-blue/30",
            error && "border-red-500 focus:border-red-500 focus:ring-red-200",
            className
          )}
          {...props}
        />
        {error && (
          <p
            role="alert"
            className={cn(
              "mt-1 text-xs font-medium",
              theme === "dark" ? "text-amber-300" : "text-red-600"
            )}
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
