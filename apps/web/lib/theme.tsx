"use client"

import type { CustomThemeRecord, MeThemeResponse } from "@krew/contracts-theme"
import {
  clampRgb,
  createCustomThemeFromRgb,
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  DEFAULT_THEME_ID,
  getTheme,
  listThemes,
  parseCustomRgb,
  type RgbColor,
  THEME_PREFERENCES,
  THEME_REGISTRY,
  type ThemeContract,
  type ThemeMode,
  type ThemePreference,
  toWebCssVarMap,
} from "@krew/ui-shared/themes"
import * as React from "react"

export type Theme = ThemePreference
export type ResolvedTheme = ThemeMode
export type ThemeId = ThemeContract["id"]

export interface ThemeContextValue {
  theme: Theme
  resolvedTheme: ResolvedTheme
  isDark: boolean
  themeName: ThemeId
  activeTheme: ThemeContract
  availableThemes: readonly ThemeContract[]
  customRgb: RgbColor
  savedCustomThemes: readonly CustomThemeRecord[]
  activeCustomThemeId: string | null
  setTheme: (theme: Theme) => void
  setThemeName: (themeName: ThemeId) => void
  setCustomTheme: (rgb: RgbColor) => void
  selectSavedCustomTheme: (customThemeId: string) => void
  hydrateFromServer: (data: MeThemeResponse) => void
  clearUserThemeCache: () => void
  toggleTheme: () => void
}

export const THEME_STORAGE_KEY = "krew-theme"
export const THEME_NAME_STORAGE_KEY = "krew-theme-name"
export const CUSTOM_THEME_RGB_STORAGE_KEY = "krew-custom-theme-rgb"
export const CUSTOM_THEME_CSS_STORAGE_KEY = "krew-custom-theme-css"

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

export function parseThemePreference(
  value: unknown,
  fallback: Theme = "system"
): Theme {
  return (
    THEME_PREFERENCES.find((preference) => preference === value) ?? fallback
  )
}

export function parseThemeName(
  value: unknown,
  fallback: ThemeId = DEFAULT_THEME_ID
): ThemeId {
  if (
    typeof value === "string" &&
    (value === CUSTOM_THEME_ID || THEME_REGISTRY.has(value))
  ) {
    return value
  }
  return fallback === CUSTOM_THEME_ID || THEME_REGISTRY.has(fallback)
    ? fallback
    : DEFAULT_THEME_ID
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "light"
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export function ThemeScript({
  storageKey = THEME_STORAGE_KEY,
  themeNameStorageKey = THEME_NAME_STORAGE_KEY,
  customCssStorageKey = CUSTOM_THEME_CSS_STORAGE_KEY,
}: {
  storageKey?: string
  themeNameStorageKey?: string
  customCssStorageKey?: string
}) {
  const validThemeIds = JSON.stringify(listThemes().map((item) => item.id))
  const defaultId = JSON.stringify(DEFAULT_THEME_ID)
  const customId = JSON.stringify(CUSTOM_THEME_ID)
  const modeKey = JSON.stringify(storageKey)
  const nameKey = JSON.stringify(themeNameStorageKey)
  const customCssKey = JSON.stringify(customCssStorageKey)

  const scriptSrc = `(function(){try{var r=document.documentElement;var k=${modeKey};var nk=${nameKey};var ck=${customCssKey};var valid=${validThemeIds};var def=${defaultId};var cid=${customId};var t=localStorage.getItem(k);var s=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var d=t==="dark"||(!t&&s)||(t==="system"&&s);if(d){r.classList.add("dark");}else{r.classList.remove("dark");}var n=localStorage.getItem(nk);var rawCss=n===cid?localStorage.getItem(ck):null;if(rawCss){var parsed=JSON.parse(rawCss);var vars=parsed&&(d?parsed.dark:parsed.light);if(vars){for(var prop in vars){if(Object.prototype.hasOwnProperty.call(vars,prop)){r.style.setProperty(prop,vars[prop]);}}r.setAttribute("data-theme",cid);return;}}var name=n&&valid.indexOf(n)!==-1?n:def;r.setAttribute("data-theme",name);}catch(e){}})();`
  return <script dangerouslySetInnerHTML={{ __html: scriptSrc }} />
}

export interface ThemeProviderProps {
  children: React.ReactNode
  defaultTheme?: Theme
  defaultThemeName?: ThemeId
  storageKey?: string
  themeNameStorageKey?: string
  customRgbStorageKey?: string
  customCssStorageKey?: string
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === "system") {
    return getSystemTheme()
  }
  return theme === "dark" ? "dark" : "light"
}

function readStoredCustomRgb(customRgbStorageKey: string): RgbColor | null {
  try {
    const raw = localStorage.getItem(customRgbStorageKey)
    return raw ? parseCustomRgb(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

function withStorage(action: () => void) {
  try {
    action()
  } catch {}
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultThemeName = DEFAULT_THEME_ID,
  storageKey = THEME_STORAGE_KEY,
  themeNameStorageKey = THEME_NAME_STORAGE_KEY,
  customRgbStorageKey = CUSTOM_THEME_RGB_STORAGE_KEY,
  customCssStorageKey = CUSTOM_THEME_CSS_STORAGE_KEY,
}: ThemeProviderProps) {
  const safeDefaultName = parseThemeName(defaultThemeName)
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [customRgb, setCustomRgbState] =
    React.useState<RgbColor>(DEFAULT_CUSTOM_RGB)
  const [themeName, setThemeNameState] =
    React.useState<ThemeId>(safeDefaultName)
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(() =>
    defaultTheme === "dark" ? "dark" : "light"
  )
  const [savedCustomThemes, setSavedCustomThemes] = React.useState<
    readonly CustomThemeRecord[]
  >([])
  const [activeCustomThemeId, setActiveCustomThemeId] = React.useState<
    string | null
  >(null)
  const [hasRestored, setHasRestored] = React.useState(false)

  // Hydrate stored theme after initial mount so SSR and first client render match.
  React.useEffect(() => {
    let nextTheme = defaultTheme
    let nextRgb = DEFAULT_CUSTOM_RGB
    let nextName = safeDefaultName

    try {
      nextTheme = parseThemePreference(
        localStorage.getItem(storageKey),
        defaultTheme
      )
      const storedRgb = readStoredCustomRgb(customRgbStorageKey)
      if (storedRgb) {
        nextRgb = storedRgb
      }
      const rawName = localStorage.getItem(themeNameStorageKey)
      if (rawName === CUSTOM_THEME_ID) {
        nextName = storedRgb ? CUSTOM_THEME_ID : safeDefaultName
      } else {
        nextName = parseThemeName(rawName, safeDefaultName)
      }
    } catch {
      // Keep defaults when storage access is restricted.
    }

    setThemeState(nextTheme)
    setCustomRgbState(nextRgb)
    setThemeNameState(nextName)
    setResolvedTheme(resolveTheme(nextTheme))
    setHasRestored(true)
  }, [
    customRgbStorageKey,
    defaultTheme,
    safeDefaultName,
    storageKey,
    themeNameStorageKey,
  ])

  const availableThemes = React.useMemo(() => listThemes(), [])
  const activeTheme = React.useMemo(
    () =>
      themeName === CUSTOM_THEME_ID
        ? createCustomThemeFromRgb(customRgb)
        : getTheme(themeName),
    [themeName, customRgb]
  )

  React.useEffect(() => {
    if (!hasRestored || typeof document === "undefined") return
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark")
  }, [hasRestored, resolvedTheme])

  React.useEffect(() => {
    if (!hasRestored || typeof document === "undefined") return
    const root = document.documentElement
    root.setAttribute("data-theme", themeName)

    const varMap = toWebCssVarMap(activeTheme, resolvedTheme)
    if (themeName === CUSTOM_THEME_ID) {
      for (const [prop, value] of Object.entries(varMap)) {
        root.style.setProperty(prop, value)
      }
    } else {
      for (const prop of Object.keys(varMap)) {
        root.style.removeProperty(prop)
      }
    }
  }, [hasRestored, themeName, activeTheme, resolvedTheme])

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const media = window.matchMedia("(prefers-color-scheme: dark)")

    const handleChange = (e: MediaQueryListEvent) => {
      if (theme === "system") {
        setResolvedTheme(e.matches ? "dark" : "light")
      }
    }

    media.addEventListener("change", handleChange)
    return () => media.removeEventListener("change", handleChange)
  }, [theme])

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      setThemeState(nextTheme)
      withStorage(() => localStorage.setItem(storageKey, nextTheme))
      setResolvedTheme(resolveTheme(nextTheme))
    },
    [storageKey]
  )

  const persistCustomMirror = React.useCallback(
    (rgb: RgbColor, builtTheme: ThemeContract) => {
      withStorage(() => {
        localStorage.setItem(customRgbStorageKey, JSON.stringify(rgb))
        localStorage.setItem(
          customCssStorageKey,
          JSON.stringify({
            light: toWebCssVarMap(builtTheme, "light"),
            dark: toWebCssVarMap(builtTheme, "dark"),
          })
        )
        localStorage.setItem(themeNameStorageKey, CUSTOM_THEME_ID)
      })
    },
    [customCssStorageKey, customRgbStorageKey, themeNameStorageKey]
  )

  const applyCustomRgb = React.useCallback(
    (rgb: RgbColor, customId: string | null) => {
      const safeRgb = clampRgb(rgb)
      const builtTheme = createCustomThemeFromRgb(safeRgb)
      if (customId !== null) {
        setActiveCustomThemeId(customId)
      }
      setCustomRgbState(safeRgb)
      setThemeNameState(CUSTOM_THEME_ID)
      persistCustomMirror(safeRgb, builtTheme)
    },
    [persistCustomMirror]
  )

  const setThemeName = React.useCallback(
    (nextThemeName: ThemeId) => {
      const normalized = parseThemeName(nextThemeName)
      setThemeNameState(normalized)
      if (normalized !== CUSTOM_THEME_ID) {
        setActiveCustomThemeId(null)
      }
      withStorage(() => localStorage.setItem(themeNameStorageKey, normalized))
    },
    [themeNameStorageKey]
  )

  const setCustomTheme = React.useCallback(
    (rgb: RgbColor) => {
      applyCustomRgb(rgb, null)
    },
    [applyCustomRgb]
  )

  const selectSavedCustomTheme = React.useCallback(
    (customThemeId: string) => {
      const target = savedCustomThemes.find((item) => item.id === customThemeId)
      if (!target) return
      applyCustomRgb({ r: target.r, g: target.g, b: target.b }, target.id)
    },
    [applyCustomRgb, savedCustomThemes]
  )

  const hydrateFromServer = React.useCallback(
    (data: MeThemeResponse) => {
      const nextTheme = parseThemePreference(data.preference.mode, defaultTheme)
      setSavedCustomThemes(data.customThemes)
      setThemeState(nextTheme)
      setResolvedTheme(resolveTheme(nextTheme))

      withStorage(() => localStorage.setItem(storageKey, nextTheme))

      const activeCustom = data.customThemes.find(
        (item) => item.id === data.preference.activeCustomThemeId
      )
      if (data.preference.themeId === CUSTOM_THEME_ID && activeCustom) {
        applyCustomRgb(
          { r: activeCustom.r, g: activeCustom.g, b: activeCustom.b },
          activeCustom.id
        )
        return
      }

      const safeId =
        data.preference.themeId === CUSTOM_THEME_ID
          ? safeDefaultName
          : parseThemeName(data.preference.themeId, safeDefaultName)
      setActiveCustomThemeId(null)
      setThemeNameState(safeId)
      withStorage(() => {
        localStorage.setItem(themeNameStorageKey, safeId)
        localStorage.removeItem(customRgbStorageKey)
        localStorage.removeItem(customCssStorageKey)
      })
    },
    [
      applyCustomRgb,
      customCssStorageKey,
      customRgbStorageKey,
      defaultTheme,
      safeDefaultName,
      storageKey,
      themeNameStorageKey,
    ]
  )

  const clearUserThemeCache = React.useCallback(() => {
    setSavedCustomThemes([])
    setActiveCustomThemeId(null)
    setCustomRgbState(DEFAULT_CUSTOM_RGB)
    setThemeNameState(safeDefaultName)
    setThemeState(defaultTheme)
    setResolvedTheme(resolveTheme(defaultTheme))
    withStorage(() => {
      localStorage.removeItem(themeNameStorageKey)
      localStorage.removeItem(customRgbStorageKey)
      localStorage.removeItem(customCssStorageKey)
    })
  }, [
    customCssStorageKey,
    customRgbStorageKey,
    defaultTheme,
    safeDefaultName,
    themeNameStorageKey,
  ])

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }, [resolvedTheme, setTheme])

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      isDark: resolvedTheme === "dark",
      themeName,
      activeTheme,
      availableThemes,
      customRgb,
      savedCustomThemes,
      activeCustomThemeId,
      setTheme,
      setThemeName,
      setCustomTheme,
      selectSavedCustomTheme,
      hydrateFromServer,
      clearUserThemeCache,
      toggleTheme,
    }),
    [
      theme,
      resolvedTheme,
      themeName,
      activeTheme,
      availableThemes,
      customRgb,
      savedCustomThemes,
      activeCustomThemeId,
      setTheme,
      setThemeName,
      setCustomTheme,
      selectSavedCustomTheme,
      hydrateFromServer,
      clearUserThemeCache,
      toggleTheme,
    ]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext)
  if (!context) {
    return {
      theme: "light",
      resolvedTheme: "light",
      isDark: false,
      themeName: DEFAULT_THEME_ID,
      activeTheme: getTheme(DEFAULT_THEME_ID),
      availableThemes: listThemes(),
      customRgb: DEFAULT_CUSTOM_RGB,
      savedCustomThemes: [],
      activeCustomThemeId: null,
      setTheme: () => {},
      setThemeName: () => {},
      setCustomTheme: () => {},
      selectSavedCustomTheme: () => {},
      hydrateFromServer: () => {},
      clearUserThemeCache: () => {},
      toggleTheme: () => {},
    }
  }
  return context
}
