/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"] ,
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0b1118",
          800: "#121a24",
          700: "#1a2533"
        },
        slateblue: {
          600: "#2b4c7e",
          500: "#35588c"
        },
        cyan: {
          500: "#17a2b8",
          400: "#3bb9cf"
        },
        amber: {
          500: "#f0b429"
        },
        emerald: {
          500: "#2fb67a"
        }
      },
      fontFamily: {
        display: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        body: ["IBM Plex Sans", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        card: "0 10px 30px rgba(10, 15, 22, 0.15)"
      },
      backgroundImage: {
        "grid": "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};
