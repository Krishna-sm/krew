import { themeFactory } from "./krew-green"

export const goibiboTheme = themeFactory.extend({
  id: "goibibo",
  label: "Goibibo",
  description: "Vibrant travel orange with deep navy dark surfaces",
  status: "stable",
  colors: {
    brand: { light: "#e25500", dark: "#ff8a4c" },
    "brand-text": { light: "#b53e00", dark: "#ffa372" },
    "brand-strong": { light: "#9a3412", dark: "#ff8a4c" },
    "brand-soft": { light: "#fff4ed", dark: "#2b160c" },
    bg: { light: "#f9fafc", dark: "#0d1321" },
    surface: { light: "#ffffff", dark: "#151d2e" },
    text: { light: "#0f172a", dark: "#f1f5f9" },
    "text-muted": { light: "#475569", dark: "#94a3b8" },
    border: { light: "#e2e8f0", dark: "#27344d" },
    "accent-orange": { light: "#c26a0a", dark: "#f5b849" },
    "accent-orange-text": { light: "#924d05", dark: "#f5b849" },
    "accent-orange-soft": { light: "#fef7e6", dark: "#2e220b" },
    "status-pending": { light: "#854d0e", dark: "#facc15" },
    "status-pending-bg": { light: "#fef9c3", dark: "#2c2208" },
  },
  krewMark: {
    background: "#9a3412",
    letter: "#ffffff",
    dot: "#ff8a4c",
  },
})
