/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep space backgrounds
        'void': '#050508',
        'abyss': '#0a0a0f',
        'depth': '#0e0e14',
        'surface': {
          '0': '#050508',
          '1': '#0a0a0f',
          '2': '#0f0f16',
          '3': '#14141c',
          '4': '#1a1a24',
          '5': '#22222e',
        },

        // Text hierarchy
        'ink': {
          'primary': '#f0f0f5',
          'secondary': '#a0a0b0',
          'muted': '#606070',
          'faint': '#303040',
          'ghost': '#1a1a24',
        },

        // Signal green - the hero color
        'signal': {
          DEFAULT: '#00ff87',
          'bright': '#00ffaa',
          'dim': '#00cc6a',
          'muted': '#009955',
          'faint': 'rgba(0, 255, 135, 0.1)',
          'glow': 'rgba(0, 255, 135, 0.15)',
        },

        // Semantic colors
        'negative': {
          DEFAULT: '#ff4d6a',
          'dim': '#cc3d55',
          'faint': 'rgba(255, 77, 106, 0.1)',
        },
        'caution': {
          DEFAULT: '#ffb800',
          'dim': '#cc9300',
          'faint': 'rgba(255, 184, 0, 0.1)',
        },
        'info': {
          DEFAULT: '#00b4ff',
          'dim': '#0090cc',
          'faint': 'rgba(0, 180, 255, 0.1)',
        },

        // Glass effects
        'glass': {
          'white': 'rgba(255, 255, 255, 0.03)',
          'light': 'rgba(255, 255, 255, 0.05)',
          'medium': 'rgba(255, 255, 255, 0.08)',
        },
      },

      fontFamily: {
        'sans': ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        'mono': ['JetBrains Mono', 'SF Mono', 'Fira Code', 'monospace'],
        'display': ['Inter', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        'xxs': ['0.625rem', { lineHeight: '1.4' }],
        'xs': ['0.75rem', { lineHeight: '1.5' }],
        'sm': ['0.8125rem', { lineHeight: '1.5' }],
        'base': ['0.9375rem', { lineHeight: '1.6' }],
        'lg': ['1.125rem', { lineHeight: '1.4' }],
        'xl': ['1.25rem', { lineHeight: '1.3' }],
        '2xl': ['1.5rem', { lineHeight: '1.2' }],
        '3xl': ['2rem', { lineHeight: '1.1' }],
        '4xl': ['2.5rem', { lineHeight: '1.05' }],
        '5xl': ['3.5rem', { lineHeight: '1' }],
      },

      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },

      borderRadius: {
        'sm': '0.25rem',
        'DEFAULT': '0.5rem',
        'md': '0.625rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.25rem',
      },

      boxShadow: {
        'glow-sm': '0 0 20px -5px rgba(0, 255, 135, 0.2)',
        'glow': '0 0 40px -10px rgba(0, 255, 135, 0.3)',
        'glow-lg': '0 0 60px -15px rgba(0, 255, 135, 0.4)',
        'inner-glow': 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        'card': '0 4px 24px -4px rgba(0, 0, 0, 0.5)',
        'card-hover': '0 8px 40px -8px rgba(0, 0, 0, 0.6)',
      },

      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'hero-glow': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0, 255, 135, 0.15), transparent)',
        'card-shine': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%, transparent 100%)',
      },

      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'fade-up': 'fadeUp 0.5s ease-out',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'scan': 'scan 4s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },

      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px -5px rgba(0, 255, 135, 0.3)' },
          '50%': { boxShadow: '0 0 30px -5px rgba(0, 255, 135, 0.5)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        scan: {
          '0%, 100%': { transform: 'translateX(-100%)' },
          '50%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },

      backdropBlur: {
        'xs': '2px',
      },
    },
  },
  plugins: [],
}
