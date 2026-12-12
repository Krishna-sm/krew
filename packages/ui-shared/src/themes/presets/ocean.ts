import { themeFactory } from "./krew-green"

export const oceanTheme = themeFactory.extend({
  id: "ocean",
  label: "Ocean",
  description: "Crisp cerulean blue with deep marine slate surfaces",
  status: "stable",
  colors: {
    brand: { light: "#0284c7", dark: "#38bdf8" },
    "brand-text": { light: "#0369a1", dark: "#7dd3fc" },
    "brand-strong": { light: "#075985", dark: "#38bdf8" },
    "brand-soft": { light: "#f0f9ff", dark: "#0f2438" },
    bg: { light: "#f6fafe", dark: "#0a1520" },
    surface: { light: "#ffffff", dark: "#112030" },
    text: { light: "#0c1b2a", dark: "#f0f7ff" },
    "text-muted": { light: "#475d73", dark: "#93abc2" },
    border: { light: "#dce9f5", dark: "#22384f" },
  },
  krewMark: {
    background: "#075985",
    letter: "#ffffff",
    dot: "#38bdf8",
  },
})
