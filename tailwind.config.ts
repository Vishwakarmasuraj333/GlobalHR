import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#23A7DF",
          "blue-hover": "#1B94C8",
          "blue-light": "#E8F6FC",
          dark: "#045089",
          "dark-hover": "#033E6B",
          charcoal: "#292E32",
          "charcoal-deep": "#212528",
          "charcoal-light": "#363D42",
          orange: "#F59E0B",
          "orange-hover": "#D98206",
          "orange-accent": "#E85D2A",
          surface: "#F5F7FB",
        },
        corp: {
          navy: "#0B1F3A",
          "deep-navy": "#102B4E",
          blue: "#2563EB",
          sky: "#38BDF8",
          teal: "#0D9488",
          orange: "#F59E0B",
          bg: "#F5F7FB",
          surface: "#FFFFFF",
          ink: "#172033",
          muted: "#64748B",
          border: "#E2E8F0",
          "dark-bg": "#0B1220",
          "dark-sidebar": "#111C2E",
          "dark-card": "#172338",
          "dark-surface": "#1E293B",
          "dark-ink": "#F8FAFC",
          "dark-muted": "#A7B4C8",
          "dark-border": "#334155",
        },
      },
      fontFamily: {
        sans: ["var(--font-open-sans)", "system-ui", "sans-serif"],
        heading: ["var(--font-montserrat)", "var(--font-open-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(11, 31, 58, 0.08)",
        elevated: "0 12px 40px -8px rgba(11, 31, 58, 0.2)",
        header: "0 2px 12px rgba(11, 31, 58, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
