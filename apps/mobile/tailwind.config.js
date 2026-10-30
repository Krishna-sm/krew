/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./features/**/*.{js,jsx,ts,tsx}",
    "../../packages/ui-native/src/**/*.{js,jsx,ts,tsx}",
    "../../packages/ui-shared/src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset"), require("@krew/ui-native/preset")],
}
