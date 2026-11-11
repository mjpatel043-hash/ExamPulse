import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: {
          50: "#fffef9",
          100: "#faf7f0",
          200: "#f5f0e1",
          300: "#eee4ce",
          400: "#dfcfae",
          500: "#c7b189",
        },
        ink: {
          DEFAULT: "#1b1a17",
          faded: "#4a473f",
          pencil: "#6b665c",
        },
        highlighter: {
          DEFAULT: "#fef08a",
          vibrant: "#fde047",
          coral: "#fecdd3",
          green: "#bbf7d0",
          blue: "#bae6fd",
        },
        redpen: {
          DEFAULT: "#dc2626",
          dark: "#991b1b",
          light: "#fee2e2",
        },
        pencilblue: {
          DEFAULT: "#2563eb",
          dark: "#1d4ed8",
          light: "#dbeafe",
        },
        chalkboard: {
          bg: "#182320",
          surface: "#21302c",
          border: "#334641",
          white: "#f3f4f6",
          dim: "#9ca3af",
          yellow: "#fde047",
          green: "#4ade80",
          red: "#f87171",
        },
      },
      fontFamily: {
        serif: ['"DM Serif Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"Space Mono"', "Courier New", "monospace"],
        hand: ['"Kalam"', '"Caveat"', "cursive"],
      },
      boxShadow: {
        hard: "3px 3px 0px #1b1a17",
        "hard-sm": "2px 2px 0px #1b1a17",
        "hard-lg": "5px 5px 0px #1b1a17",
        "hard-chalk": "3px 3px 0px rgba(0,0,0,0.5)",
        "hard-chalk-lg": "5px 5px 0px rgba(0,0,0,0.6)",
      },
      borderWidth: {
        3: "3px",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
export default config;
