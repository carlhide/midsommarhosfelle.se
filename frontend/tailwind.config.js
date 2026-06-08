/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midsommar: {
          green: '#2D7D32',
          'green-light': '#4CAF50',
          'green-dark': '#1B5E20',
          yellow: '#F9A825',
          'yellow-light': '#FFB300',
          white: '#FAFAFA',
          cream: '#FFF8E1',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}