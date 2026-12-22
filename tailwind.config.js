/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--bg-base-rgb) / <alpha-value>)",
        bgBase: "rgb(var(--bg-base-rgb) / <alpha-value>)",
        bgSurface: "rgb(var(--bg-surface-rgb) / <alpha-value>)",
        bgElevated: "rgb(var(--bg-elevated-rgb) / <alpha-value>)",
        inkPrimary: "rgb(var(--text-primary-rgb) / <alpha-value>)",
        inkSecondary: "rgb(var(--text-secondary-rgb) / <alpha-value>)",
        inkMuted: "rgb(var(--text-muted-rgb) / <alpha-value>)",
        borderSubtle: "var(--border-subtle)",
        borderStrong: "var(--border-strong)",
        accentPink: "rgb(var(--accent-pink-rgb) / <alpha-value>)",
        accentGreen: "rgb(var(--accent-green-rgb) / <alpha-value>)",
        onAccentGreen: "rgb(var(--on-accent-green-rgb) / <alpha-value>)",
        onAccentPink: "rgb(var(--on-accent-pink-rgb) / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
}
