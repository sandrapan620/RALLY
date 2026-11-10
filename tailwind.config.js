/**
 * NativeWind / Tailwind config.
 * Minimal on FE-01. DS-02 replaces this file so the theme is imported from
 * lib/theme.ts — don't add colors or sizes here.
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
