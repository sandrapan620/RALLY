/**
 * NativeWind / Tailwind config.
 * All design values come from lib/theme.ts (Tailwind loads TS imports via jiti).
 * Don't add hex colors or sizes here — add them to lib/theme.ts.
 *
 * @type {import('tailwindcss').Config}
 */
const { tailwindTheme } = require('./lib/theme');

module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: tailwindTheme,
  },
  plugins: [],
};
