/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0A1A3F',
          deep: '#061230',
          surface: '#0E2352',
        },
        royal: {
          DEFAULT: '#0B5FB5',
        },
        cyan: {
          ai: '#29B6FF',
        },
        brand: {
          red: '#D8403C',
          gold: '#D4A93C',
        },
        softgrey: '#E8EDF5',
        lightbg: '#F4F8FF',
        lighttext: '#334766',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1280px',
      },
      borderRadius: {
        btn: '12px',
        card: '18px',
      },
      boxShadow: {
        'cyan-glow': '0 10px 30px rgba(41, 182, 255, 0.25)',
        'red-glow': '0 10px 28px rgba(216, 64, 60, 0.36)',
        'royal-glow': '0 10px 32px rgba(11, 95, 181, 0.30)',
        'light-card': '0 12px 32px rgba(10, 26, 63, 0.08), 0 2px 8px rgba(11, 95, 181, 0.06)',
        'light-card-hover': '0 20px 44px rgba(11, 95, 181, 0.14), 0 4px 12px rgba(41, 182, 255, 0.14)',
      },
    },
  },
  plugins: [],
};
