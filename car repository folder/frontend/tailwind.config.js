/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Showroom-floor palette
        charcoal: '#1B1E22',   // page background
        panel: '#24282D',      // card / surface background
        line: '#383D42',       // hairline borders, dividers
        showroom: '#F2F1EC',   // primary text / off-white
        racing: '#C8352E',     // primary CTA - racing red
        'racing-dark': '#A32A24',
        steel: '#4A6A8A',      // secondary accent - steel blue
        amber: '#E8A33D',      // low-stock warning
      },
      fontFamily: {
        display: ['"Oswald"', 'sans-serif'],       // signage / headings
        body: ['"Inter"', 'sans-serif'],           // body copy
        mono: ['"JetBrains Mono"', 'monospace'],   // prices, stock, VINs
      },
    },
  },
  plugins: [],
};
