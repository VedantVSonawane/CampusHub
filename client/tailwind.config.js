/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf2f4',
          100: '#fde6e9',
          600: '#e11d48', // Bright Red for buttons
          800: '#941C35', // PCU Official "Old Brick" Red (Primary)
          900: '#80132b',
        },
        accent: {
          500: '#104F7E', // PCU Official "Chathams Blue" (Secondary)
          900: '#0a3250',
        }
      }
    },
  },
  plugins: [],
}
