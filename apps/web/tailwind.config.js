/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        primaryDark: 'rgb(var(--color-primary-dark) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        success: 'rgb(var(--color-success) / <alpha-value>)',
        danger: 'rgb(var(--color-danger) / <alpha-value>)',
        warning: 'rgb(var(--color-warning) / <alpha-value>)',
        text: 'rgb(var(--color-text) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        surfaceAlt: 'rgb(var(--color-surface-alt) / <alpha-value>)',
        background: 'rgb(var(--color-background) / <alpha-value>)',
        backdrop: 'rgb(var(--color-backdrop) / <alpha-value>)'
      },
      fontFamily: {
        heading: ['Manrope', 'system-ui', 'sans-serif'],
        body: ['"Source Sans 3"', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        card: '28px',
        field: '18px'
      },
      boxShadow: {
        soft: '0 24px 60px -32px rgba(15, 23, 42, 0.35)',
        lift: '0 30px 90px -40px rgba(15, 23, 42, 0.45)',
        glow: '0 18px 48px -24px rgba(20, 184, 166, 0.6)'
      },
      backgroundImage: {
        'spotlight-light':
          'radial-gradient(circle at top left, rgba(45, 212, 191, 0.18), transparent 35%), radial-gradient(circle at top right, rgba(251, 146, 60, 0.12), transparent 28%)',
        'spotlight-dark':
          'radial-gradient(circle at top left, rgba(45, 212, 191, 0.22), transparent 34%), radial-gradient(circle at top right, rgba(56, 189, 248, 0.14), transparent 26%)'
      },
      keyframes: {
        fadeUp: {
          '0%': {
            opacity: '0',
            transform: 'translateY(18px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)'
          }
        },
        float: {
          '0%, 100%': {
            transform: 'translateY(0)'
          },
          '50%': {
            transform: 'translateY(-6px)'
          }
        },
        pulseSoft: {
          '0%, 100%': {
            opacity: '0.65'
          },
          '50%': {
            opacity: '1'
          }
        },
        shimmer: {
          '0%': {
            transform: 'translateX(-100%)'
          },
          '100%': {
            transform: 'translateX(220%)'
          }
        }
      },
      animation: {
        'fade-up': 'fadeUp 420ms ease-out',
        float: 'float 6s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 1.8s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite'
      }
    }
  },
  plugins: []
};
