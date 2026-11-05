import { colors } from "@krew/ui-shared/tokens"
import { DarkTheme, DefaultTheme, type Theme } from "expo-router"

export type ResolvedScheme = "light" | "dark"

export function navigationTheme(scheme: ResolvedScheme): Theme {
  const base = scheme === "dark" ? DarkTheme : DefaultTheme
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.brand[scheme],
      background: colors.bg[scheme],
      card: colors.bg[scheme],
      text: colors.text[scheme],
      border: colors.border[scheme],
    },
  }
}
