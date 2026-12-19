import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#01A6B0",
          50: "#E6F7F8",
          100: "#CCEFF1",
          200: "#99DFE3",
          300: "#66CFD5",
          400: "#33BFC7",
          500: "#01A6B0",
          600: "#01858D",
          700: "#01646A",
          800: "#014347",
          900: "#012224",
        },
        border: {
          DEFAULT: "#E4E6E9",
        },
        surface: {
          DEFAULT: "#F7F8F9",
          elevated: "#FFFFFF",
        },
        charcoal: {
          DEFAULT: "#2D2F33",
          50: "#F4F4F5",
          100: "#E8E9EA",
          200: "#D1D2D4",
          300: "#A3A5A9",
          400: "#757880",
          500: "#2D2F33",
          600: "#242628",
          700: "#1B1C1E",
          800: "#121314",
          900: "#090A0A",
        },
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "system-ui", "sans-serif"],
        arabic: ["var(--font-ibm-plex-arabic)", "Tahoma", "sans-serif"],
      },
      letterSpacing: {
        wider: "0.08em",
        widest: "0.16em",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-up": "slideUp 0.7s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
