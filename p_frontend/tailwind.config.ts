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
          DEFAULT: "#64117d", //main brand navbar
          50: "#64117d", //Card Gradient color
          100: "#64117d", //Card border color
          200: "#8bcfe9",
          300: "#73bde2",
          400: "#64117d", //Icons
          500: "#64117d", //Label
          600: "#2b7fff", 
          700: "#1a6fb3",
          800: "#065ca2", 
          900: "#044378",
          button:"#64117d", //Buttons
          header:"#64117d", //Headers
        },
      
    },
  },
},
  plugins: [],
};

export default config;

