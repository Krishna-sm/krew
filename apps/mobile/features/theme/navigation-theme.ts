import {
  DEFAULT_THEME_ID,
  getTheme,
  type ThemeContract,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import { DarkTheme, DefaultTheme, type Theme } from "expo-router"

export type ResolvedScheme = ThemeMode

export function navigationTheme(
  scheme: ResolvedScheme,
  themeOrId: ThemeContract | string | null = DEFAULT_THEME_ID
): Theme {
  const base = scheme === "dark" ? DarkTheme : DefaultTheme
  const resolved =
    typeof themeOrId === "object" && themeOrId !== null
      ? themeOrId
      : getTheme(themeOrId)
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: resolved.colors.brand[scheme],
      background: resolved.colors.bg[scheme],
      card: resolved.colors.bg[scheme],
      text: resolved.colors.text[scheme],
      border: resolved.colors.border[scheme],
    },
  }
}
