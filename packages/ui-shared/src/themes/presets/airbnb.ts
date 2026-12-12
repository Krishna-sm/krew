import { themeFactory } from "./krew-green"

export const airbnbTheme = themeFactory.extend({
  id: "airbnb",
  label: "Airbnb",
  description: "Warm coral rose with alabaster and charcoal surfaces",
  status: "stable",
  colors: {
    brand: { light: "#d91b42", dark: "#ff5a76" },
    "brand-text": { light: "#b31235", dark: "#ff8599" },
    "brand-strong": { light: "#960e2c", dark: "#ff5a76" },
    "brand-soft": { light: "#fff1f3", dark: "#2c1219" },
    bg: { light: "#faf8f7", dark: "#141214" },
    surface: { light: "#ffffff", dark: "#1e1a1d" },
    text: { light: "#1c1917", dark: "#f5f5f4" },
    "text-muted": { light: "#57534e", dark: "#a8a29e" },
    border: { light: "#e7e5e4", dark: "#312b2f" },
    "accent-pink": { light: "#c23b8a", dark: "#ee7bc0" },
    "accent-pink-text": { light: "#9c226b", dark: "#ee7bc0" },
    "accent-pink-soft": { light: "#fdf0f8", dark: "#331628" },
    "status-rejected": { light: "#991b1b", dark: "#fca5a5" },
    "status-rejected-bg": { light: "#fee2e2", dark: "#351414" },
  },
  krewMark: {
    background: "#960e2c",
    letter: "#ffffff",
    dot: "#ff5a76",
  },
})
