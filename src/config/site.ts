export const siteConfig = {
  name: "Global HR",
  tagline: "Progress Starts Inside.",
  description:
    "HR Software for companies where people matter. Make HR processes quick, easy, and simple with HR analytics, performance management, and talent management.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  trialDurationDays: Number(process.env.TRIAL_DURATION_DAYS ?? 14),
  copyrightYear: 2026,
  companyAbout:
    "We've always believed that our competitors could never emulate the passion we have for our business and the fact that we only care about one thing: client satisfaction.",
  headerNav: [
    { label: "Home", href: "/" },
    { label: "Tour", href: "/tour" },
    { label: "Showcase", href: "/showcase" },
    { label: "Pricing", href: "/pricing-plan" },
    { label: "Who we are", href: "/about-us" },
    { label: "Reach us", href: "/contact" },
    { label: "Web Login", href: "/login" },
  ],
  footerQuickLinks: [
    { label: "Home", href: "/" },
    { label: "Tour", href: "/tour" },
    { label: "Showcase", href: "/showcase" },
    { label: "Pricing", href: "/pricing-plan" },
    { label: "Who we are", href: "/about-us" },
    { label: "How to use", href: "/how-to-use" },
    { label: "Contact", href: "/contact" },
  ],
  footerApplicationLinks: [
    { label: "Login", href: "/login" },
    { label: "Sign Up", href: "/register" },
    { label: "Register as Vendor", href: "/register/vendor" },
    { label: "Register as Support", href: "/register/support" },
    { label: "Shop", href: "/shop" },
  ],
  footerPartnerLinks: [
    { label: "Partner Login", href: "/login?type=partner" },
    { label: "Register As Partner", href: "/register/partner" },
    { label: "Partner's Home", href: "/partner" },
  ],
  socialLinks: [
    { label: "Facebook", href: "https://facebook.com", key: "facebook" },
    { label: "Twitter", href: "https://twitter.com", key: "twitter" },
    { label: "LinkedIn", href: "https://linkedin.com", key: "linkedin" },
  ],
} as const;
