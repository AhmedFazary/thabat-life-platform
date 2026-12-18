/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"Noto Sans Arabic"', 'Tahoma', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', '"Courier New"', 'Cairo', '"Noto Sans Arabic"', 'monospace'],
      },
      colors: {
        // لوحة أحمد الأولى: رمل دافي + أخضر مريمي + نحاسي هادي
        sand: { 50: '#F7F4EE', 100: '#F1ECE2', 200: '#E8E1D4', 300: '#D9D0BE' },
        card: '#FFFFFF',
        ink: { DEFAULT: '#2B2B26', muted: '#6B665A', soft: '#8B8577' },
        line: { DEFAULT: '#E3DED3', strong: '#CFC7B8' },
        primary: {
          50: '#EDF2ED',
          100: '#DAE4DA',
          200: '#B9CBB9',
          300: '#93AE94',
          400: '#6E8E71',
          500: '#5A7C5E',
          600: '#4F6F52',
          700: '#3F5A42',
          800: '#334A36',
          900: '#2A3D2D',
        },
        accent: {
          50: '#F7F0E9',
          100: '#EFE3D6',
          200: '#E0CDB8',
          300: '#CBAE92',
          400: '#BE9A79',
          500: '#B08968',
          600: '#9A7452',
          700: '#8A6845',
        },
        danger: {
          50: '#F8EDEA',
          100: '#F0D9D3',
          200: '#E2BDB4',
          400: '#B85F4C',
          500: '#A64B3A',
          600: '#A64B3A',
          700: '#8A3D2F',
        },
      },
    },
  },
  plugins: [],
};
