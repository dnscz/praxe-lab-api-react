/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"DM Sans"', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
      },
      colors: {
        surface: {
          0: '#0a0a0b',
          1: '#111114',
          2: '#18181d',
          3: '#1f1f26',
          4: '#27272f',
        },
        border: '#2e2e38',
        accent: {
          DEFAULT: '#e8ff47',
          dim: '#b8cc32',
        },
        text: {
          primary: '#f0f0f5',
          secondary: '#9090a8',
          muted: '#5a5a70',
        },
        status: {
          pending: '#f59e0b',
          confirmed: '#3b82f6',
          shipped: '#8b5cf6',
          delivered: '#10b981',
          cancelled: '#ef4444',
        }
      },
      keyframes: {
        fadeIn: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideIn: { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        pulse2: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '.5' } },
      },
      animation: {
        fadeIn: 'fadeIn 0.25s ease-out',
        slideIn: 'slideIn 0.3s ease-out',
        pulse2: 'pulse2 1.5s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
