import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      colors: {
        // Design tokens — map to CSS variables for dark/light
        surface: {
          DEFAULT: "var(--surface)",
          raised: "var(--surface-raised)",
          overlay: "var(--surface-overlay)",
        },
        ink: {
          DEFAULT: "var(--ink)",
          muted: "var(--ink-muted)",
          faint: "var(--ink-faint)",
        },
        border: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          subtle: "var(--accent-subtle)",
        },
      },
      typography: {
        DEFAULT: {
          css: {
            "--tw-prose-body": "var(--ink)",
            "--tw-prose-headings": "var(--ink)",
            "--tw-prose-links": "var(--accent)",
            "--tw-prose-bold": "var(--ink)",
            "--tw-prose-code": "var(--ink)",
            "--tw-prose-pre-code": "var(--ink)",
            "--tw-prose-pre-bg": "var(--surface-raised)",
            "--tw-prose-quotes": "var(--ink-muted)",
            "--tw-prose-quote-borders": "var(--accent)",
            "--tw-prose-hr": "var(--border)",
            "--tw-prose-captions": "var(--ink-faint)",
            maxWidth: "none",
            fontSize: "1.0625rem",
            lineHeight: "1.78",
            "h1,h2,h3,h4": {
              fontWeight: "700",
              letterSpacing: "-0.02em",
            },
            h1: { fontSize: "2.25rem", lineHeight: "1.2" },
            h2: { fontSize: "1.5rem", lineHeight: "1.3", marginTop: "2.5rem" },
            h3: { fontSize: "1.25rem", lineHeight: "1.4", marginTop: "2rem" },
            a: {
              textDecoration: "none",
              borderBottom: "1px solid var(--accent)",
              transition: "opacity 0.15s ease",
            },
            "a:hover": { opacity: "0.7" },
            blockquote: {
              borderLeftColor: "var(--accent)",
              borderLeftWidth: "2px",
              fontStyle: "normal",
              fontWeight: "400",
              paddingLeft: "1.25rem",
              color: "var(--ink-muted)",
            },
            "blockquote p:first-of-type::before": { content: "none" },
            "blockquote p:last-of-type::after": { content: "none" },
            code: {
              backgroundColor: "var(--surface-raised)",
              borderRadius: "0.25rem",
              padding: "0.1em 0.35em",
              fontWeight: "400",
              fontSize: "0.9em",
            },
            "code::before": { content: "none" },
            "code::after": { content: "none" },
            pre: {
              backgroundColor: "var(--surface-raised)",
              borderRadius: "0.5rem",
              border: "1px solid var(--border)",
            },
          },
        },
      },
      maxWidth: {
        reading: "65ch",
        content: "720px",
        layout: "1200px",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease forwards",
        "slide-up": "slideUp 0.25s ease forwards",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
