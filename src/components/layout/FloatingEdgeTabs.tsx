import Link from "next/link";

/**
 * Right-edge floating "Log in" and "Register" vertical tabs with
 * sleek ::before background wipe hover (zero rotation glitch).
 */
export function FloatingEdgeTabs() {
  return (
    <div
      className="animate-tabs-in fixed right-0 top-[200px] z-30 hidden sm:flex flex-col gap-2"
      aria-label="Quick Account Actions"
    >
      <Link
        href="/login"
        className="edge-tab-btn flex items-center justify-center rounded-l-lg bg-[#2563EB] px-3.5 py-6 text-[13px] font-semibold tracking-wider text-white shadow-lg border-y border-l border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
      >
        <span className="edge-tab-text">Log in</span>
      </Link>
      <Link
        href="/register"
        className="edge-tab-btn flex items-center justify-center rounded-l-lg bg-[#102B4E] px-3.5 py-6 text-[13px] font-semibold tracking-wider text-white shadow-lg border-y border-l border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
      >
        <span className="edge-tab-text">Register</span>
      </Link>
    </div>
  );
}
