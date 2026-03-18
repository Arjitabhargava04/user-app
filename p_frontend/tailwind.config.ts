import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Roboto", "ui-sans-serif", "system-ui"],
      },
    
      colors: {
        brand: {
          DEFAULT: "#065ca2", //main brand navbar
          50: "#f5fbfd", //Card Gradient color
          100: "#a4e0ef", //Card border color
          200: "#8bcfe9",
          300: "#73bde2",
          400: "#51a2ff", //Icons
          500: "#4596cf", //Label
          600: "#2b7fff", 
          700: "#1a6fb3",
          800: "#065ca2", 
          900: "#044378",
          button:"#ff5f30", //Buttons
          header:"#d2e9f2bd", //Headers
        },
      
    },
  },
},
  plugins: [],
};

export default config;

