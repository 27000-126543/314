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
        brand: {
          50: '#f0f7f4',
          100: '#d4e8dc',
          200: '#a8d1b9',
          300: '#7cba96',
          400: '#50a373',
          500: '#2E8B6D',
          600: '#256f57',
          700: '#1A3C34',
          800: '#14302a',
          900: '#0e241f',
        },
        gold: {
          50: '#fdf8ed',
          100: '#f9ecd0',
          200: '#f0d59a',
          300: '#e7bd64',
          400: '#D4A853',
          500: '#c4922e',
          600: '#a07424',
          700: '#7d581c',
          800: '#5a3f14',
          900: '#37260c',
        },
        ivory: '#FAFAF5',
        warm: {
          50: '#F5F3EF',
          100: '#E8E4DE',
          200: '#D5CFC5',
          300: '#B8B0A2',
          400: '#9A9080',
        },
        charcoal: '#2C2C2C',
        coral: '#E85D4A',
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Noto Sans SC', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'Consolas', 'monospace'],
      },
      fontSize: {
        'display-lg': ['2.5rem', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        'display': ['2rem', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        'display-sm': ['1.5rem', { lineHeight: '1.3' }],
        'heading': ['1.25rem', { lineHeight: '1.4' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6' }],
        'body': ['1rem', { lineHeight: '1.6' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5' }],
        'caption': ['0.75rem', { lineHeight: '1.5' }],
      },
      borderRadius: {
        'brand': '8px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(26,60,52,0.06), 0 4px 12px rgba(26,60,52,0.04)',
        'card-hover': '0 4px 16px rgba(26,60,52,0.1), 0 8px 24px rgba(26,60,52,0.06)',
        'elevated': '0 8px 32px rgba(26,60,52,0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
