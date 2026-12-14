import type { CustomThemeRecord, MeThemeResponse } from "@krew/contracts-theme"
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
  clearUserThemeStorage,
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
  readonly savedCustomThemes: readonly CustomThemeRecord[]
  readonly activeCustomThemeId: string | null
  readonly restored: boolean
  readonly setThemeId: (themeId: string) => Promise<void>
  readonly setCustomTheme: (rgb: RgbColor) => Promise<void>
  readonly selectSavedCustomTheme: (customThemeId: string) => Promise<void>
  readonly hydrateFromServer: (data: MeThemeResponse) => Promise<void>
  readonly clearUserThemeCache: () => Promise<void>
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
  const [savedCustomThemes, setSavedCustomThemes] = React.useState<
    readonly CustomThemeRecord[]
  >([])
  const [activeCustomThemeId, setActiveCustomThemeId] = React.useState<
    string | null
  >(null)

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
    if (normalized !== CUSTOM_THEME_ID) {
      setActiveCustomThemeId(null)
    }
    await setThemeName(normalized)
  }, [])

  const setCustomTheme = React.useCallback(async (rgb: RgbColor) => {
    const safeRgb = clampRgb(rgb)
    setCustomRgbOverride(safeRgb)
    setThemeIdOverride(CUSTOM_THEME_ID)
    await setCustomThemeRgb(safeRgb)
  }, [])

  const selectSavedCustomTheme = React.useCallback(
    async (customThemeId: string) => {
      const target = savedCustomThemes.find((item) => item.id === customThemeId)
      if (!target) return
      const safeRgb = clampRgb({ r: target.r, g: target.g, b: target.b })
      setActiveCustomThemeId(target.id)
      setCustomRgbOverride(safeRgb)
      setThemeIdOverride(CUSTOM_THEME_ID)
      await setCustomThemeRgb(safeRgb)
    },
    [savedCustomThemes]
  )

  const hydrateFromServer = React.useCallback(async (data: MeThemeResponse) => {
    setSavedCustomThemes(data.customThemes)
    setPreferenceOverride(data.preference.mode)
    await setThemePreference(data.preference.mode)

    const activeCustom = data.customThemes.find(
      (item) => item.id === data.preference.activeCustomThemeId
    )
    if (data.preference.themeId === CUSTOM_THEME_ID && activeCustom) {
      const safeRgb = clampRgb({
        r: activeCustom.r,
        g: activeCustom.g,
        b: activeCustom.b,
      })
      setActiveCustomThemeId(activeCustom.id)
      setCustomRgbOverride(safeRgb)
      setThemeIdOverride(CUSTOM_THEME_ID)
      await setCustomThemeRgb(safeRgb)
      return
    }

    const safeId =
      data.preference.themeId === CUSTOM_THEME_ID
        ? DEFAULT_THEME_ID
        : getTheme(data.preference.themeId).id
    setActiveCustomThemeId(null)
    setThemeIdOverride(safeId)
    await setThemeName(safeId)
  }, [])

  const clearUserThemeCache = React.useCallback(async () => {
    setSavedCustomThemes([])
    setActiveCustomThemeId(null)
    setCustomRgbOverride(DEFAULT_CUSTOM_RGB)
    setThemeIdOverride(DEFAULT_THEME_ID)
    setPreferenceOverride("system")
    await Promise.all([setThemePreference("system"), clearUserThemeStorage()])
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
      savedCustomThemes,
      activeCustomThemeId,
      restored: restoredState.restored,
      setThemeId,
      setCustomTheme,
      selectSavedCustomTheme,
      hydrateFromServer,
      clearUserThemeCache,
      setPreference,
    }),
    [
      theme,
      preference,
      mode,
      colors,
      customRgb,
      savedCustomThemes,
      activeCustomThemeId,
      restoredState.restored,
      setThemeId,
      setCustomTheme,
      selectSavedCustomTheme,
      hydrateFromServer,
      clearUserThemeCache,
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
    savedCustomThemes: [],
    activeCustomThemeId: null,
    restored: true,
    setThemeId: async () => {},
    setCustomTheme: async () => {},
    selectSavedCustomTheme: async () => {},
    hydrateFromServer: async () => {},
    clearUserThemeCache: async () => {},
    setPreference: async () => {},
  }
}
