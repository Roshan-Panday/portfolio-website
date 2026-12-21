/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-blue': '#00d4ff',
        'neon-pink': '#ff006e',
        'deep-purple': '#7b00ff',
        'electric': '#0066ff',
        'midnight': '#020209',
        'charcoal': '#0a0a14'
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        space: ['Space Grotesk', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
        display: ['var(--font-heading)', 'Syne', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        'theme-card': 'var(--radius-card, 20px)',
        'theme-btn': 'var(--radius-btn, 50px)',
        'theme-sm': 'var(--radius-sm, 8px)',
        'theme-md': 'var(--radius-md, 16px)',
        'theme-lg': 'var(--radius-lg, 24px)',
      },
      boxShadow: {
        'theme-glow': 'var(--card-shadow, 0 10px 30px rgba(0, 0, 0, 0.5))',
        'theme-btn': 'var(--btn-shadow, 0 0 25px rgba(0, 212, 255, 0.4))',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 20px rgba(0,212,255,0.5)' },
          '50%': { opacity: '0.7', boxShadow: '0 0 40px rgba(0,212,255,0.9)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        }
      }
    },
  },
  plugins: [],
}
