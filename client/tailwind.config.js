/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#0b1220",
        panel: "#111b2d",
        accent: "#48d6a5",
      },
    },
  },
  plugins: [],
};
