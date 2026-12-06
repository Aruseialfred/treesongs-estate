/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          950: "#0F1D14",
          900: "#172B1E",
          800: "#1F3B29",
          700: "#2C523A",
          100: "#E8EFEA"
        },
        alabaster: "#F7F5F0",
        sand: "#ECE7DC",
        gold: "#B39252"
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
