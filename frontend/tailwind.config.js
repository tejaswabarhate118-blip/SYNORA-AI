/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#A7F432',
          dark: '#0F1F16',
          darkCard: '#162C20',
          darkBorder: '#234431',
          mint: '#EAF3E7',
          mintCard: '#FFFFFF',
          mintBorder: '#D2E3CE',
          blue: '#33B8F7',
          blueMuted: '#1b3f52',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
