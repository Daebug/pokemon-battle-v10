/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          'pokemon-red': '#EF4444',
          'pokemon-blue': '#3B82F6',
          'pokemon-yellow': '#FBBF24',
          'pokemon-green': '#10B981',
          'pokemon-purple': '#8B5CF6',
          'pokemon-pink': '#EC4899',
          'pokemon-brown': '#92400E',
          'pokemon-gray': '#6B7280',
          'pokemon-black': '#1F2937',
          'pokemon-white': '#F9FAFB',
        },
        fontFamily: {
          'press-start': ['"Press Start 2P"', 'cursive'],
          'pixel': ['"VT323"', 'monospace'],
        },
        animation: {
          'bounce-slow': 'bounce 3s infinite',
          'pulse-slow': 'pulse 4s infinite',
          'spin-slow': 'spin 3s linear infinite',
        },
        backgroundImage: {
          'pokemon-pattern': "url('/src/assets/pattern.png')",
          'battle-bg': "url('/src/assets/battle-bg.png')",
        },
      },
    },
    plugins: [],
  }