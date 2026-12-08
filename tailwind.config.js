/** Sahulat design tokens */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#087F5B', dark: '#066748', light: '#D8F3E8' },
        accent: { DEFAULT: '#F4B942' },
        surface: '#F8FAF9',
        ink: '#202B27',
        line: '#E4E9E6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(32,43,39,.04), 0 8px 24px rgba(32,43,39,.06)',
        lift: '0 12px 32px rgba(8,127,91,.14)',
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
};
