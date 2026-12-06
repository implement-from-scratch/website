/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './config/**/*.{js,ts}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', '"Helvetica Neue"', 'Arial', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', '"SF Mono"', 'SFMono-Regular', '"JetBrains Mono"', 'Menlo', 'monospace'],
        hand: ['Virgil', '"Comic Sans MS"', 'cursive'],
      },
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        field: 'var(--field)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        'ink-4': 'var(--ink-4)',
        edge: 'var(--edge)',
        'edge-strong': 'var(--edge-strong)',
        accent: 'var(--accent)',
        pastel: {
          yellow: 'var(--yellow)',
          blue: 'var(--blue)',
          mint: 'var(--mint)',
          lavender: 'var(--lavender)',
          coral: 'var(--coral)',
          pink: 'var(--pink)',
          orange: 'var(--orange)',
          cyan: 'var(--cyan)',
        },
      },
      borderRadius: {
        sm: 'var(--r-sm)',
        DEFAULT: 'var(--r)',
        lg: 'var(--r-lg)',
      },
      boxShadow: {
        sm: 'var(--sh-sm)',
        DEFAULT: 'var(--sh)',
        lg: 'var(--sh-lg)',
      },
    },
  },
  plugins: [],
};
