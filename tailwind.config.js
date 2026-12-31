/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/shell.html',
    './views/**/*.js',
    './js/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0d1117',
        surface: '#161b22',
        'surface-2': '#1c2330',
        brand: '#3b82f6',
        'brand-light': '#60a5fa',
      },
      fontFamily: {
        sans: ['Oxanium', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
