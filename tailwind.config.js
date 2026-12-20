/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          100: '#e5ece8',
          200: '#c8d4cd',
          300: '#a8bcae',
          400: '#7a9184',
          500: '#4a5f54',
          600: '#33453b',
          700: '#243029',
          750: '#1a241f',
          800: '#141c18',
          900: '#0d1210',
        },
      },
    },
  },
  plugins: [],
};
