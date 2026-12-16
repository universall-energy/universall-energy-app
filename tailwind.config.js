/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F4',
        parchment: '#F3EEE4',
        lotus: {
          50: '#F7F1FA',
          100: '#EDE0F4',
          200: '#DBC0EA',
          600: '#6D3584',
          700: '#58296B',
          800: '#4A235A',
          900: '#341640'
        },
        gold: {
          50: '#FCF8EC',
          100: '#F6EBC9',
          200: '#EBD493',
          500: '#C5932C',
          600: '#B58222',
          700: '#8E6418'
        },
        ink: {
          900: '#1F1926',
          700: '#433A4D',
          500: '#6E6478'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif']
      }
    }
  },
  plugins: []
};
