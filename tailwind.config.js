/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefaf9',
          100: '#d5f2ef',
          200: '#a8d5d2',
          300: '#76bdb9',
          400: '#4e9f9b',
          500: '#0d9488',
          600: '#00897b',
          700: '#0b6962',
          800: '#0d4a47',
          900: '#0a3d3b',
          950: '#132b2c',
        },
        sidebar: {
          top: '#1d2326',
          bottom: '#0a3d3b',
        },
        canvas: '#f5f7f8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 24, 40, 0.05)',
        drawer: '-8px 0 24px -4px rgba(15, 23, 42, 0.16)',
      },
    },
  },
  plugins: [],
};
