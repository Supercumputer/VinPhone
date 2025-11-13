/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'scale-pulse': 'scalePulse 2s ease-in-out infinite', // Lặp lại vô hạn
      },
      keyframes: {
        scalePulse: {
          '0%, 100%': { transform: 'scale(1)' }, // Kích thước bình thường
          '50%': { transform: 'scale(1.2)' },    // Phóng to lên 20%
        },
      },
      fontFamily: {
        sans: ['Roboto', 'sans-serif'],
      }
    }
  },
  plugins: [],
}

