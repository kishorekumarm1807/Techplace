/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0B0D14',
          secondary: '#111522',
          sidebar: '#0D101A',
          card: '#151A29',
          border: '#252B3B',
          hover: '#1B2236',
        },
        primary: {
          DEFAULT: '#8B5CF6',
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        accent: {
          DEFAULT: '#6366F1',
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366F1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        highlight: {
          DEFAULT: '#A78BFA',
        },
        surface: {
          DEFAULT: '#0B0D14',
          secondary: '#111522',
          card: '#151A29',
          border: '#252B3B',
        },
        charcoal: {
          DEFAULT: '#F8FAFC',
          light: '#94A3B8',
        },
        muted: {
          DEFAULT: '#94A3B8',
          light: '#64748B',
        },
        success: {
          DEFAULT: '#22C55E',
        },
        warning: {
          DEFAULT: '#F59E0B',
        },
        error: {
          DEFAULT: '#EF4444',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Geist', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
