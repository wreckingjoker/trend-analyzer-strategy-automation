/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#FF823F",
          red: "#EC2323",
          black: "#1A1A1A",
          "gray-50": "#F9F9F9",
        },
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #FF823F 0%, #EC2323 100%)",
      },
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
      },
      boxShadow: {
        brand: "0 4px 24px rgba(255, 130, 63, 0.18)",
        card: "0 2px 12px rgba(0, 0, 0, 0.07)",
      },
    },
  },
  plugins: [],
};
