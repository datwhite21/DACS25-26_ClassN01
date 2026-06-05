/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#b3c7ff',
          400: '#85a3ff',
          500: '#4d73ff',
          600: '#244eff',
          700: '#002df5',
          800: '#0025c7',
          900: '#001b94',
          950: '#000f57',
        }
      }
    },
  },
  plugins: [],
}
