import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Loader({
  label = "Loading...",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-center gap-2 text-sm text-slate-500 py-8", className)}
    >
      <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
      <span>{label}</span>
    </div>
  );
}
