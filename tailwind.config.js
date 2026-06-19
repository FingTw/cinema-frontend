/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'sans-serif'],
      },
      colors: {
        admin: {
          primary: '#0f172a', /* slate-900 */
          secondary: '#475569', /* slate-600 */
          bg: '#f8fafc', /* slate-50 */
        }
      },
      keyframes: {
        slowZoomIn: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.15)' },
        },
        slowZoomOut: {
          '0%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)' },
        }
      },
      animation: {
        'slow-zoom-in': 'slowZoomIn 20s ease-in-out infinite alternate',
        'slow-zoom-out': 'slowZoomOut 20s ease-in-out infinite alternate',
      }
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
}
