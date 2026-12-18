/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          black: 'rgb(var(--rgb-cinema-black) / <alpha-value>)',
          gold: 'rgb(var(--rgb-cinema-gold) / <alpha-value>)',
          'gold-dim': 'var(--color-cinema-gold-dim)',
          white: 'rgb(var(--rgb-warm-white) / <alpha-value>)',
          charcoal: 'rgb(var(--rgb-charcoal) / <alpha-value>)',
          'charcoal-light': 'rgb(var(--rgb-charcoal-light) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
