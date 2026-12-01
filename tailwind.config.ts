import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0F172A", 800: "#1E293B", 700: "#334155" },
        page: "#F8FAFC",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-tamil)", "system-ui", "sans-serif"],
        tamil: ["var(--font-tamil)", "var(--font-inter)", "sans-serif"],
      },
      boxShadow: { card: "0 1px 2px rgba(15,23,42,.04), 0 4px 16px rgba(15,23,42,.06)" },
    },
  },
  plugins: [],
};
export default config;
