/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        rose: {
          50: '#FDF6F6',
          100: '#FAE8E9',
          200: '#F3D1D3',
          300: '#EBB5B9',
          400: '#E8B4B8',
          500: '#D99A9F',
          600: '#C98B8F',
          700: '#A86D71',
          800: '#8A575A',
          900: '#6B4346',
        },
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E2A3A',
          900: '#0F172A',
        },
        brand: {
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
          info: '#3B82F6',
        }
      },
      backgroundImage: {
        'rose-gradient': 'linear-gradient(135deg, #E8B4B8 0%, #C98B8F 100%)',
        'rose-soft': 'linear-gradient(135deg, #FAE8E9 0%, #FDF6F6 100%)',
        'slate-gradient': 'linear-gradient(135deg, #1E2A3A 0%, #334155 100%)',
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(30, 42, 58, 0.08)',
        'card-hover': '0 12px 40px -8px rgba(30, 42, 58, 0.15)',
        'rose': '0 8px 30px -8px rgba(201, 139, 143, 0.35)',
      },
      animation: {
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
