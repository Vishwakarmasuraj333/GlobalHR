import type { Config } from "tailwindcss";

const config: Config = {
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
          surface: "#F8FAFC",
        },
      },
      fontFamily: {
        sans: ["var(--font-open-sans)", "system-ui", "sans-serif"],
        heading: ["var(--font-montserrat)", "var(--font-open-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(4, 80, 137, 0.08)",
        elevated: "0 12px 40px -8px rgba(0, 0, 0, 0.18)",
        header: "0 2px 10px rgba(0, 0, 0, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
