/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        chess: {
          bg: '#161412',
          panel: '#211e1b',
          card: '#27231f',
          border: '#38312a',
          gold: '#e5a93c'
        }
      }
    }
  },
  plugins: []
};
