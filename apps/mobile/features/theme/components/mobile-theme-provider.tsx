import { ThemeProvider } from "@krew/ui-native/theme"
import {
  DEFAULT_THEME_ID,
  getTheme,
  type ResolvedThemeColors,
  resolveThemeColors,
  type ThemeContract,
  type ThemeMode,
  type ThemePreference,
  toNativeRgbVarMap,
} from "@krew/ui-shared/themes"
import { vars } from "nativewind"
import * as React from "react"
import { useColorScheme, View } from "react-native"

import { useRestoredThemePreference } from "../hooks/use-restored-theme-preference"
import { setThemeName, setThemePreference } from "../theme-preference"

export interface AppThemeContextValue {
  readonly theme: ThemeContract
  readonly themeId: string
  readonly preference: ThemePreference
  readonly mode: ThemeMode
  readonly colors: ResolvedThemeColors
  readonly restored: boolean
  readonly setThemeId: (themeId: string) => Promise<void>
  readonly setPreference: (preference: ThemePreference) => Promise<void>
}

const AppThemeContext = React.createContext<AppThemeContextValue | null>(null)

export function MobileThemeProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const systemScheme = useColorScheme()
  const restoredState = useRestoredThemePreference()
  const [preferenceOverride, setPreferenceOverride] =
    React.useState<ThemePreference | null>(null)
  const [themeIdOverride, setThemeIdOverride] = React.useState<string | null>(
    null
  )

  const preference = preferenceOverride ?? restoredState.preference
  const themeId = themeIdOverride ?? restoredState.themeId
  const theme = React.useMemo(() => getTheme(themeId), [themeId])
  const mode: ThemeMode =
    preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference
  const colors = React.useMemo(
    () => resolveThemeColors(theme.id, mode),
    [theme.id, mode]
  )
  const themeVars = React.useMemo(
    () => vars(toNativeRgbVarMap(theme, mode)),
    [theme, mode]
  )

  const setThemeId = React.useCallback(async (nextId: string) => {
    const normalized = getTheme(nextId).id
    setThemeIdOverride(normalized)
    await setThemeName(normalized)
  }, [])

  const setPreference = React.useCallback(
    async (nextPreference: ThemePreference) => {
      setPreferenceOverride(nextPreference)
      await setThemePreference(nextPreference)
    },
    []
  )

  const value = React.useMemo<AppThemeContextValue>(
    () => ({
      theme,
      themeId: theme.id,
      preference,
      mode,
      colors,
      restored: restoredState.restored,
      setThemeId,
      setPreference,
    }),
    [
      theme,
      preference,
      mode,
      colors,
      restoredState.restored,
      setThemeId,
      setPreference,
    ]
  )

  return (
    <AppThemeContext.Provider value={value}>
      <ThemeProvider themeId={theme.id} mode={mode}>
        <View className="flex-1 bg-bg" style={themeVars}>
          {children}
        </View>
      </ThemeProvider>
    </AppThemeContext.Provider>
  )
}

export function useAppTheme(): AppThemeContextValue {
  const context = React.useContext(AppThemeContext)
  if (context) return context

  const fallbackTheme = getTheme(DEFAULT_THEME_ID)
  return {
    theme: fallbackTheme,
    themeId: fallbackTheme.id,
    preference: "system",
    mode: "light",
    colors: resolveThemeColors(fallbackTheme.id, "light"),
    restored: true,
    setThemeId: async () => {},
    setPreference: async () => {},
  }
}
