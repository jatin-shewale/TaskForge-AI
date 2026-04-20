/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glass: '0 20px 60px rgba(2, 6, 23, 0.45)',
        glow: '0 0 0 1px rgba(96, 165, 250, 0.25), 0 20px 60px rgba(59, 130, 246, 0.15)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
      backgroundImage: {
        'taskforge-grid':
          'radial-gradient(circle at top, rgba(96, 165, 250, 0.18), transparent 35%), radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.12), transparent 22%), radial-gradient(circle at 20% 80%, rgba(168, 85, 247, 0.12), transparent 18%)',
      },
    },
  },
  plugins: [],
}
