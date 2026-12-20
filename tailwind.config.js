/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B0B0F',
        surface: '#121218',
        elevated: '#181822',
        border: '#232332',
        'border-hover': '#3C3454',
        'text-primary': '#F4F4F7',
        'text-secondary': '#A19EB3',
        'text-muted': '#6B687D',
        accent: '#B794F6',
        'accent-hover': '#CEB5FF',
        status: {
          verified: '#4EC99B',
          pending: '#E5B869',
          declined: '#E06C75',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
      },
    },
  },
  plugins: [],
};
