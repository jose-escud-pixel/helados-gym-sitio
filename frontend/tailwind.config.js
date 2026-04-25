/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx}", "./public/index.html"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        heading: ["Outfit", "sans-serif"],
        body: ["Manrope", "sans-serif"],
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        gyg: {
          navy: {
            DEFAULT: "rgb(var(--g-navy) / <alpha-value>)",
            light: "rgb(var(--g-navy-light) / <alpha-value>)",
            dark: "rgb(var(--g-navy-dark) / <alpha-value>)",
          },
          cream: {
            DEFAULT: "rgb(var(--g-cream) / <alpha-value>)",
            muted: "rgb(var(--g-cream-muted) / <alpha-value>)",
          },
          panel: {
            DEFAULT: "rgb(var(--g-panel) / <alpha-value>)",
            light: "rgb(var(--g-panel-light) / <alpha-value>)",
          },
          accent: {
            DEFAULT: "rgb(var(--g-accent) / <alpha-value>)",
            soft: "rgb(var(--g-accent-soft) / <alpha-value>)",
          },
        },
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
