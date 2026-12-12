import { buildThemeValue, ThemeProvider } from "@krew/ui-native/theme"
import {
  clampRgb,
  createCustomThemeFromRgb,
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  DEFAULT_THEME_ID,
  getTheme,
  type ResolvedThemeColors,
  resolveThemeColors,
  type RgbColor,
  type ThemeContract,
  type ThemeMode,
  type ThemePreference,
  toNativeRgbVarMap,
} from "@krew/ui-shared/themes"
import { vars } from "nativewind"
import * as React from "react"
import { useColorScheme, View } from "react-native"

import { useRestoredThemePreference } from "../hooks/use-restored-theme-preference"
import {
  resolveThemeMode,
  setCustomThemeRgb,
  setThemeName,
  setThemePreference,
} from "../theme-preference"

export interface AppThemeContextValue {
  readonly theme: ThemeContract
  readonly themeId: string
  readonly preference: ThemePreference
  readonly mode: ThemeMode
  readonly colors: ResolvedThemeColors
  readonly customRgb: RgbColor
  readonly restored: boolean
  readonly setThemeId: (themeId: string) => Promise<void>
  readonly setCustomTheme: (rgb: RgbColor) => Promise<void>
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
  const [customRgbOverride, setCustomRgbOverride] =
    React.useState<RgbColor | null>(null)

  const preference = preferenceOverride ?? restoredState.preference
  const themeId = themeIdOverride ?? restoredState.themeId
  const customRgb = customRgbOverride ?? restoredState.customRgb

  const theme = React.useMemo(
    () =>
      themeId === CUSTOM_THEME_ID
        ? createCustomThemeFromRgb(customRgb)
        : getTheme(themeId),
    [themeId, customRgb]
  )
  const mode = resolveThemeMode(preference, systemScheme)
  const colors = React.useMemo(
    () => buildThemeValue(mode, undefined, theme).colors,
    [theme, mode]
  )
  const themeVars = React.useMemo(
    () => vars(toNativeRgbVarMap(theme, mode)),
    [theme, mode]
  )

  const setThemeId = React.useCallback(async (nextId: string) => {
    const normalized =
      nextId === CUSTOM_THEME_ID ? CUSTOM_THEME_ID : getTheme(nextId).id
    setThemeIdOverride(normalized)
    await setThemeName(normalized)
  }, [])

  const setCustomTheme = React.useCallback(async (rgb: RgbColor) => {
    const safeRgb = clampRgb(rgb)
    setCustomRgbOverride(safeRgb)
    setThemeIdOverride(CUSTOM_THEME_ID)
    await setCustomThemeRgb(safeRgb)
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
      customRgb,
      restored: restoredState.restored,
      setThemeId,
      setCustomTheme,
      setPreference,
    }),
    [
      theme,
      preference,
      mode,
      colors,
      customRgb,
      restoredState.restored,
      setThemeId,
      setCustomTheme,
      setPreference,
    ]
  )

  return (
    <AppThemeContext.Provider value={value}>
      <ThemeProvider theme={theme} mode={mode}>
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
    customRgb: DEFAULT_CUSTOM_RGB,
    restored: true,
    setThemeId: async () => {},
    setCustomTheme: async () => {},
    setPreference: async () => {},
  }
}
