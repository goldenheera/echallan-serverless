/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        gov: {
          navy: '#0F2A4A',
          dark: '#091B32',
          blue: '#1D4ED8',
          royal: '#1E40AF',
          light: '#EFF6FF',
          accent: '#D97706',
        },
      },
    },
  },
  plugins: [],
};
