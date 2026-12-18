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
        background: "var(--bg-base)",
        bgBase: "var(--bg-base)",
        bgSurface: "var(--bg-surface)",
        bgElevated: "var(--bg-elevated)",
        inkPrimary: "var(--text-primary)",
        inkSecondary: "var(--text-secondary)",
        inkMuted: "var(--text-muted)",
        borderSubtle: "var(--border-subtle)",
        borderStrong: "var(--border-strong)",
        accentPink: "var(--accent-pink)",
        accentGreen: "var(--accent-green)",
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
