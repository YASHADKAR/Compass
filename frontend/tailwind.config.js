/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#09090B",
          900: "#111113",
          800: "#1A1A1D",
          700: "#22222A",
        },
        paper: {
          DEFAULT: "#F8F7F4",
          muted: "#A1A1AA",
          dim: "#71717A",
        },
        gold: {
          DEFAULT: "#C9A86A",
          soft: "#B8975A",
        },
        glow: {
          DEFAULT: "#4FD1FF",
        },
        background: "#09090B",
        foreground: "#F8F7F4",
        border: "rgba(248, 247, 244, 0.08)",
        input: "rgba(248, 247, 244, 0.08)",
        ring: "#C9A86A",
        primary: { DEFAULT: "#F8F7F4", foreground: "#09090B" },
        secondary: { DEFAULT: "#111113", foreground: "#F8F7F4" },
        muted: { DEFAULT: "#1A1A1D", foreground: "#A1A1AA" },
        accent: { DEFAULT: "#C9A86A", foreground: "#09090B" },
        destructive: { DEFAULT: "#7F1D1D", foreground: "#F8F7F4" },
        card: { DEFAULT: "#111113", foreground: "#F8F7F4" },
        popover: { DEFAULT: "#111113", foreground: "#F8F7F4" },
      },
      fontFamily: {
        editorial: ['"Cormorant Garamond"', "serif"],
        sans: ["Outfit", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      letterSpacing: {
        ultra: "0.32em",
      },
      borderRadius: {
        lg: "12px",
        md: "8px",
        sm: "4px",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "slow-pulse": { "0%,100%": { opacity: ".4" }, "50%": { opacity: "1" } },
        "drift": { "0%,100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(0,-6px,0)" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "slow-pulse": "slow-pulse 4s ease-in-out infinite",
        "drift": "drift 8s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
