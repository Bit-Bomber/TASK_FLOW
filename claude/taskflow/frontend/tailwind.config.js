/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#dde6ff',
          200: '#c3cfff',
          400: '#7b8fff',
          500: '#5563f7',
          600: '#4149e0',
          700: '#333dbb',
          800: '#252897',
          900: '#171a6e',
        },
        surface: {
          50:  '#f8f9fc',
          100: '#f0f1f8',
          200: '#e4e6f0',
          800: '#1c1d2e',
          900: '#12131f',
          950: '#0b0c16',
        }
      }
    }
  },
  plugins: []
}
