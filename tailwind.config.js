/** @type {import('tailwindcss').Config} */

// Tokens are driven by CSS variables (see src/index.css) so we can ship both the
// "warm coal" dark theme and a light theme from the same class names.
const withVar = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: withVar('--bg'),
        surface: withVar('--surface'),
        'surface-2': withVar('--surface-2'),
        'surface-3': withVar('--surface-3'),
        border: withVar('--border'),
        text: withVar('--text'),
        muted: withVar('--text-muted'),
        faint: withVar('--text-faint'),
        accent: withVar('--accent'),
        'accent-hover': withVar('--accent-hover'),
        'accent-soft': withVar('--accent-soft'),
        'accent-hi': withVar('--accent-hi'),
        success: withVar('--success'),
        danger: withVar('--danger'),
        neutral: withVar('--neutral'),
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '16px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        spin: {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
