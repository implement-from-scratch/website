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
        sans: ['"IBM Plex Sans"', '"Helvetica Neue"', 'Arial', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', '"SF Mono"', 'Menlo', 'monospace'],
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
          orange: 'var(--orange)',
          blue: 'var(--blue)',
          green: 'var(--green)',
          violet: 'var(--violet)',
          red: 'var(--red)',
          yellow: 'var(--yellow)',
          teal: 'var(--teal)',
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
