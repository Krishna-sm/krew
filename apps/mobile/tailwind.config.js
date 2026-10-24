/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "../../packages/ui-native/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset"), require("@krew/ui-native/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}
