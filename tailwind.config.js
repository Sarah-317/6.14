/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'deep-space': '#0A0F1C',
        'deep-space-light': '#111827',
        'deep-space-lighter': '#1A1F2E',
        'neon': '#00F0B5',
        'neon-dim': '#00C896',
        'amber-glow': '#F5A623',
        'ice-blue': '#4FC3F7',
        'neon-purple': '#E040FB',
        'neon-orange': '#FF6E40',
        'neon-green': '#69F0AE',
        'neon-yellow': '#FFD740',
        'glass': 'rgba(255, 255, 255, 0.05)',
        'glass-border': 'rgba(255, 255, 255, 0.1)',
      },
      fontFamily: {
        'orbitron': ['Orbitron', 'sans-serif'],
        'noto': ['Noto Sans SC', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'neon': '0 0 20px rgba(0, 240, 181, 0.3)',
        'neon-strong': '0 0 40px rgba(0, 240, 181, 0.5)',
        'neon-purple': '0 0 20px rgba(224, 64, 251, 0.3)',
        'neon-blue': '0 0 20px rgba(79, 195, 247, 0.3)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'typing': 'typing 1.5s steps(30) infinite',
      },
      keyframes: {
        pulseNeon: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 240, 181, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 240, 181, 0.6)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { opacity: '0.6' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        typing: {
          '0%': { width: '0' },
          '100%': { width: '100%' },
        },
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0, 240, 181, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 181, 0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
};
