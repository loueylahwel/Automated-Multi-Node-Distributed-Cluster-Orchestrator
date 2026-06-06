/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Space Mono', 'monospace'],
      },
      colors: {
        base: '#080c10',
        surface: '#0d1117',
        elevated: '#161b22',
        overlay: '#1c2330',
        border: '#21262d',
        accent: {
          green: '#3fb950',
          blue: '#388bfd',
          orange: '#f0883e',
          red: '#f85149',
          yellow: '#d29922',
          purple: '#a371f7',
        },
      },
    },
  },
  plugins: [],
}
