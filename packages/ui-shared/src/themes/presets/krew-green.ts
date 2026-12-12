import { colors, krewMark } from "../../tokens/tokens"
import { createDefaultTheme, createThemeFactory } from "../factory"

export const krewGreenTheme = createDefaultTheme({
  id: "krew-green",
  label: "Krew Green",
  description: "Default calm green workspace theme",
  status: "stable",
  colors,
  krewMark,
})

export const themeFactory = createThemeFactory(krewGreenTheme)
