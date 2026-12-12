import { themeFactory } from "./krew-green"

export const violetTheme = themeFactory.extend({
  id: "violet",
  label: "Violet",
  description: "Rich amethyst violet with midnight plum surfaces",
  status: "stable",
  colors: {
    brand: { light: "#7c3aed", dark: "#a78bfa" },
    "brand-text": { light: "#6d28d9", dark: "#c4b5fd" },
    "brand-strong": { light: "#5b21b6", dark: "#a78bfa" },
    "brand-soft": { light: "#f5f3ff", dark: "#21183b" },
    bg: { light: "#faf9fe", dark: "#110e1c" },
    surface: { light: "#ffffff", dark: "#1a162b" },
    text: { light: "#161129", dark: "#f4f2ff" },
    "text-muted": { light: "#524b69", dark: "#a19bb8" },
    border: { light: "#e7e3f5", dark: "#2f294a" },
  },
  krewMark: {
    background: "#5b21b6",
    letter: "#ffffff",
    dot: "#a78bfa",
  },
})
