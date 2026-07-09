/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        comic: {
          red: '#E23636',
          blue: '#1E90FF',
          yellow: '#FFD700',
          green: '#2ECC40',
          paper: '#FFFEF0',
          ink: '#000000',
          dark: '#2C2C2C',
        }
      },
      boxShadow: {
        'comic-sm': '2px 2px 0 0 #000000',
        'comic-md': '4px 4px 0 0 #000000',
        'comic-lg': '6px 6px 0 0 #000000',
        'comic-xl': '8px 8px 0 0 #000000',
      },
      borderWidth: {
        '3': '3px',
      },
      screens: {
        'c-xs': {'max': '767px'},
        'c-sm': {'min': '768px'},
        'c-md': {'min': '992px'},
        'c-lg': {'min': '1200px'},
      }
    },
  },
  plugins: [],
}
