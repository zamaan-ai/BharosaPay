/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          150: '#F5EFE1',
          200: '#EFE5D0',
          300: '#E2D3B4',
          400: '#D2BD95',
          500: '#C0A477',
          900: '#4A3B22',
        },
        royal: {
          950: '#041B12',
          900: '#072E1F',
          850: '#0B3E2B',
          800: '#0F4F37',
          700: '#156B4B',
          600: '#1C875F',
          500: '#24A877',
          400: '#38C58F',
          100: '#DDF4EB',
          50: '#EEFAF4',
        },
        gold: {
          900: '#5C4409',
          800: '#7F5E0C',
          700: '#A47A10',
          600: '#C79615',
          500: '#E6AF1D',
          400: '#F3C53E',
          300: '#F8D76E',
          200: '#FCE7A2',
          100: '#FEF4D5',
          50: '#FFFBEF',
        },
      },
    },
  },
  plugins: [],
};
