/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        emerald2: '#0B3D2E', gold: '#C9A227', goldlight: '#E8C766',
        obsidian: '#0A0F0D', ivory: '#F5EFE0', river: '#0E7C7B'
      },
      fontFamily: { serif: ['Georgia', 'serif'], sans: ['system-ui', 'sans-serif'] }
    }
  },
  plugins: []
}
