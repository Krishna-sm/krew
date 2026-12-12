import { colors, krewMark } from "../../tokens/tokens"
import { createDefaultTheme, createThemeFactory } from "../factory"

export const krewGreenTheme = createDefaultTheme({
  id: "krew-green",
  label: "Emerald",
  description: "Balanced emerald palette with warm neutral surfaces",
  status: "stable",
  colors,
  krewMark,
})

export const themeFactory = createThemeFactory(krewGreenTheme)
