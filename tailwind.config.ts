import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12233f",
        canvas: "#f5f7fa",
        line: "#e6eaf0",
        muted: "#667085",
        accent: "#3158d4",
      },
      boxShadow: {
        panel: "0 2px 8px rgba(16, 24, 40, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
