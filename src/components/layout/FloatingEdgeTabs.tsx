import Link from "next/link";

/**
 * Recreates the iconic right-edge floating orange "Log in" and "Register"
 * vertical tabs visible along the right viewport edge in the Global HR screenshot.
 */
export function FloatingEdgeTabs() {
  return (
    <div
      className="animate-tabs-in fixed right-0 top-[210px] z-30 hidden sm:flex flex-col gap-1.5"
      aria-label="Quick Account Actions"
    >
      <Link
        href="/login"
        className="floating-edge-tab flex items-center justify-center rounded-r-md bg-brand-orange px-2 py-4 text-[12px] font-semibold tracking-wide text-white shadow-md transition-all duration-200 hover:-translate-x-1 hover:bg-brand-orange-hover hover:shadow-lg"
      >
        Log in
      </Link>
      <Link
        href="/register"
        className="floating-edge-tab flex items-center justify-center rounded-r-md bg-[#E8910C] px-2 py-4 text-[12px] font-semibold tracking-wide text-white shadow-md transition-all duration-200 hover:-translate-x-1 hover:bg-brand-orange-hover hover:shadow-lg"
      >
        Register
      </Link>
    </div>
  );
}
