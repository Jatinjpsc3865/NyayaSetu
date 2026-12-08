/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        civic: {
          ink: '#122118',
          surface: '#F2F5F3',
          card: '#FAFDFB',
          muted: '#4A5D51',
          border: '#CDD7D0',
          disabled: '#84948A',
          green: '#166534',
          ochre: '#B45309',
          crimson: '#B91C1C',
        },
      },
      fontFamily: {
        display: [
          'Plus Jakarta Sans',
          'Inter',
          'Noto Sans Devanagari',
          'Noto Sans Gujarati',
          'system-ui',
          'sans-serif',
        ],
        sans: [
          'Inter',
          'Plus Jakarta Sans',
          'Noto Sans Devanagari',
          'Noto Sans Gujarati',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
