/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // === Variant A: Obsidian Glass (Dashboard shell) ===
        "primary": "#ffb5a0",
        "primary-container": "#ff5722",
        "primary-fixed": "#ffdbd1",
        "primary-fixed-dim": "#ffb5a0",
        "on-primary": "#5f1500",
        "on-primary-container": "#541200",
        "on-primary-fixed": "#3b0900",
        "on-primary-fixed-variant": "#862200",
        "inverse-primary": "#b02f00",

        "secondary": "#cdbdff",
        "secondary-container": "#5203d5",
        "secondary-fixed": "#e8deff",
        "secondary-fixed-dim": "#cdbdff",
        "on-secondary": "#370096",
        "on-secondary-container": "#c0acff",
        "on-secondary-fixed": "#20005f",
        "on-secondary-fixed-variant": "#4f00d0",

        "tertiary": "#86cfff",
        "tertiary-container": "#019ad8",
        "tertiary-fixed": "#c8e6ff",
        "tertiary-fixed-dim": "#86cfff",
        "on-tertiary": "#00344c",
        "on-tertiary-container": "#002d43",
        "on-tertiary-fixed": "#001e2e",
        "on-tertiary-fixed-variant": "#004c6d",

        "error": "#ffb4ab",
        "error-container": "#93000a",
        "on-error": "#690005",
        "on-error-container": "#ffdad6",

        "surface": "#131313",
        "surface-dim": "#131313",
        "surface-bright": "#3a3939",
        "surface-container-lowest": "#0e0e0e",
        "surface-container-low": "#1c1b1b",
        "surface-container": "#201f1f",
        "surface-container-high": "#2a2a2a",
        "surface-container-highest": "#353534",
        "surface-variant": "#353534",
        "surface-tint": "#ffb5a0",

        "on-surface": "#e5e2e1",
        "on-surface-variant": "#e4beb4",
        "on-background": "#e5e2e1",
        "background": "#131313",

        "outline": "#ab8980",
        "outline-variant": "#5b4039",
        "inverse-surface": "#e5e2e1",
        "inverse-on-surface": "#313030",

        // === Variant B extras: Luminous Ember (Auth/standalone) ===
        "primary-dim": "#ff7255",
        "secondary-dim": "#ff6a9e",
        "tertiary-dim": "#e99210",
        "error-dim": "#d7383b",
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "full": "9999px",
      },
      fontFamily: {
        "headline": ["Plus Jakarta Sans", "sans-serif"],
        "body": ["Plus Jakarta Sans", "sans-serif"],
        "label": ["Plus Jakarta Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
