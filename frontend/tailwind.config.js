/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fire: {
          50: '#fff1f0',
          100: '#ffdfdc',
          500: '#ff3b30',
          600: '#e0281e',
          700: '#b81c13',
          glow: '#ff5722'
        },
        glass: {
          card: 'rgba(18, 24, 38, 0.65)',
          border: 'rgba(255, 255, 255, 0.12)',
          highlight: 'rgba(255, 255, 255, 0.05)',
          input: 'rgba(15, 20, 32, 0.8)'
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-fire': 'glowFire 2s ease-in-out infinite alternate',
        'radar-sweep': 'radarSweep 4s linear infinite',
      },
      keyframes: {
        glowFire: {
          '0%': { boxShadow: '0 0 15px rgba(255, 59, 48, 0.3), inset 0 0 15px rgba(255, 59, 48, 0.2)' },
          '100%': { boxShadow: '0 0 35px rgba(255, 87, 34, 0.8), inset 0 0 25px rgba(255, 87, 34, 0.4)' },
        },
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}
