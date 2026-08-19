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
        fazenda: {
          50: '#fbf9f4',
          100: '#f5efe4',
          200: '#eadbc6',
          300: '#dcbe9f',
          400: '#cc9e74',
          500: '#bf8353',
          600: '#a86842',
          700: '#875037',
          800: '#6e4130',
          900: '#5a372a',
          950: '#321c15',
        },
        forest: {
          50: '#f2f8f5',
          100: '#e1efe7',
          200: '#c5ded2',
          300: '#9bc3b3',
          400: '#6ea390',
          500: '#4d8774',
          600: '#396b5b',
          700: '#2f564a',
          800: '#28463d',
          900: '#233b34',
          950: '#11211d',
        },
        amberGold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      }
    },
  },
  plugins: [],
}
