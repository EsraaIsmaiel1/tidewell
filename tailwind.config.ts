import type { Config } from 'tailwindcss';

// Reads an `R G B` channel variable so opacity modifiers like bg-tide-25/20 keep working.
const v = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

const config = {
  darkMode: 'media',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',

    // Or if using `src` directory:
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      // Colors that change between light and dark mode are CSS variables set in app/globals.css.
      colors: {
        fill: {
          1: 'rgba(255, 255, 255, 0.10)',
        },
        surface: v('surface'),
        // Semantic tokens that the shadcn/ui primitives (components/ui) reference.
        primary: { DEFAULT: '#0D7F6D', foreground: '#FFFFFF' },
        secondary: { DEFAULT: v('tide-50'), foreground: v('tide-900') },
        accent: { DEFAULT: v('tide-25'), foreground: v('tide-900') },
        destructive: { DEFAULT: v('destructive'), foreground: '#FFFFFF', tint: v('destructive-tint') },
        muted: { DEFAULT: v('gray-100'), foreground: v('gray-500') },
        popover: { DEFAULT: v('surface'), foreground: v('black-1') },
        background: v('surface'),
        foreground: v('black-1'),
        input: v('gray-400'), // 3:1 or more against the surface in both modes
        ring: v('tide-700'),
        // Tidewell brand palette (see BRAND.md). 500 and 600 are fills that stay the same in dark mode.
        tide: {
          25: v('tide-25'),
          50: v('tide-50'),
          100: v('tide-100'),
          200: '#7FD8C4',
          500: '#17A38A',
          600: '#0D7F6D',
          700: v('tide-700'),
          900: v('tide-900'),
        },
        coral: {
          100: '#FFE4DC',
          500: '#FF7759',
          600: '#E85C3E',
        },
        sand: v('sand'),
        indigo: {
          500: '#6172F3',
          700: '#3538CD',
        },
        success: {
          25: v('success-25'),
          50: v('success-50'),
          100: v('success-100'),
          600: v('success-600'),
          700: v('success-700'),
          900: v('success-900'),
        },
        pink: {
          25: v('pink-25'),
          100: v('pink-100'),
          500: '#EE46BC',
          600: v('pink-600'),
          700: v('pink-700'),
          900: v('pink-900'),
        },
        black: {
          1: v('black-1'), // Harbor: headings and wordmark
          2: v('black-2'),
        },
        gray: {
          25: v('gray-25'),
          100: v('gray-100'),
          200: v('gray-200'),
          300: v('gray-300'),
          400: v('gray-400'),
          500: v('gray-500'),
          600: v('gray-600'),
          700: v('gray-700'),
          900: v('gray-900'),
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(120deg, #0A5F53 0%, #0D7F6D 100%)',
        'gradient-mesh': "url('/icons/gradient-mesh.svg')",
        'harbor-gradient': 'linear-gradient(120deg, #0B2530 0%, #1E4E5C 100%)',
      },
      boxShadow: {
        form: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
        chart: '0px 1px 3px 0px rgba(16, 24, 40, 0.10), 0px 1px 2px 0px rgba(16, 24, 40, 0.06)',
        profile:
          '0px 12px 16px -4px rgba(16, 24, 40, 0.08), 0px 4px 6px -2px rgba(16, 24, 40, 0.03)',
        creditCard: '8px 10px 16px 0px rgba(0, 0, 0, 0.05)',
      },
      fontFamily: {
        inter: 'var(--font-inter)',
        display: 'var(--font-display)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;

export default config;
