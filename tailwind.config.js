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
      }
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
}
