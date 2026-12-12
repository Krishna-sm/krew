import { themeFactory } from "./krew-green"

export const indigoTheme = themeFactory.extend({
  id: "indigo",
  label: "Indigo",
  description: "Crisp enterprise indigo with cool slate surfaces",
  status: "stable",
  colors: {
    brand: { light: "#4f46e5", dark: "#818cf8" },
    "brand-text": { light: "#4338ca", dark: "#a5b4fc" },
    "brand-strong": { light: "#3730a3", dark: "#818cf8" },
    "brand-soft": { light: "#eef2ff", dark: "#1e1b4b" },
    bg: { light: "#f8fafc", dark: "#0b1120" },
    surface: { light: "#ffffff", dark: "#131c31" },
    text: { light: "#0f172a", dark: "#f1f5f9" },
    "text-muted": { light: "#475569", dark: "#94a3b8" },
    border: { light: "#e2e8f0", dark: "#24324a" },
  },
  krewMark: {
    background: "#3730a3",
    letter: "#ffffff",
    dot: "#818cf8",
  },
})
