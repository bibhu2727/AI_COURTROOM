import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#08090c",
        surface: {
          DEFAULT: "#0f1117",
          subtle: "#141720",
          elevated: "#1a1e2a",
          border: "#232838",
          highlight: "#2e3548",
        },
        plaintiff: {
          DEFAULT: "#dc2626",
          light: "#ef4444",
          dark: "#991b1b",
          subtle: "rgba(220, 38, 38, 0.12)",
          border: "rgba(239, 68, 68, 0.3)",
        },
        defendant: {
          DEFAULT: "#2563eb",
          light: "#3b82f6",
          dark: "#1d4ed8",
          subtle: "rgba(37, 99, 235, 0.12)",
          border: "rgba(59, 130, 246, 0.3)",
        },
        judge: {
          DEFAULT: "#d97706",
          light: "#f59e0b",
          dark: "#b45309",
          brass: "#c89b3c",
          subtle: "rgba(217, 119, 6, 0.12)",
          border: "rgba(245, 158, 11, 0.35)",
        },
        warm: {
          50: "#fafaf9",
          100: "#f5f5f4",
          200: "#e7e5e4",
          300: "#d6d3d1",
          400: "#a8a29e",
          500: "#78716c",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "Inter",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        serif: ["Newsreader", "Charter", "Georgia", "Cambria", "serif"],
        mono: [
          "JetBrains Mono",
          "SF Mono",
          "Fira Code",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      keyframes: {
        pulseBorder: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(1000%)" },
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "pulse-border": "pulseBorder 2s ease-in-out infinite",
        scan: "scanline 3s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

