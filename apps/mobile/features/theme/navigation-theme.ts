import {
  DEFAULT_THEME_ID,
  resolveThemeColors,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import { DarkTheme, DefaultTheme, type Theme } from "expo-router"

export type ResolvedScheme = ThemeMode

export function navigationTheme(
  scheme: ResolvedScheme,
  themeId: string | null = DEFAULT_THEME_ID
): Theme {
  const base = scheme === "dark" ? DarkTheme : DefaultTheme
  const colors = resolveThemeColors(themeId, scheme)
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.brand,
      background: colors.bg,
      card: colors.bg,
      text: colors.text,
      border: colors.border,
    },
  }
}
