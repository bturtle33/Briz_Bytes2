import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cork: {
          DEFAULT: "#B98B5E",
          dark: "#8C6239",
          border: "#7a5638",
        },
        ink: "#4A3F35",
        paper: "#FBF3E3",
        rose: "#D9534F",
        sage: "#8AA173",
        gold: "#D4A24C",
      },
      fontFamily: {
        hand: ["var(--font-caveat)", "cursive"],
        kalam: ["var(--font-kalam)", "cursive"],
        shadows: ["var(--font-shadows)", "cursive"],
        patrick: ["var(--font-patrick)", "cursive"],
        body: ["var(--font-poppins)", "sans-serif"],
      },
      boxShadow: {
        pin: "0 3px 4px rgba(0,0,0,0.35)",
        item: "0 8px 16px rgba(0,0,0,0.28)",
        floaty: "0 18px 30px rgba(0,0,0,0.35)",
      },
      keyframes: {
        spin: { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } },
        spotlight: {
          "0%": { filter: "drop-shadow(0 0 0px rgba(255,220,140,0))" },
          "25%": { filter: "drop-shadow(0 0 22px rgba(255,220,140,0.95))" },
          "100%": { filter: "drop-shadow(0 0 0px rgba(255,220,140,0))" },
        },
        floatUp: {
          "0%": { opacity: "1", transform: "translateY(0) scale(0.6)" },
          "100%": { opacity: "0", transform: "translateY(-38px) scale(1.2)" },
        },
      },
      animation: {
        spin: "spin 1s linear infinite",
        spotlight: "spotlight 1.9s ease",
        floatUp: "floatUp 0.9s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
