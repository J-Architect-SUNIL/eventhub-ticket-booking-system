/** Colours point at CSS variables (see index.css) so light/dark themes need no dark: variants. */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)", alt: "var(--bg2)", surface: "var(--surface)", ink: "var(--text)", muted: "var(--muted)",
        line: "var(--border)", soft: "var(--soft)", softink: "var(--soft-ink)", ok: "var(--ok)",
        brand: { DEFAULT: "var(--brand)", hover: "var(--brand-h)" },
      },
      fontFamily: { sans: ["DM Sans", "system-ui", "sans-serif"] },
      keyframes: { float: { "50%": { transform: "translateY(-10px)" } } },
      animation: { float: "float 7s ease-in-out infinite" },
    },
  },
  plugins: [],
};
