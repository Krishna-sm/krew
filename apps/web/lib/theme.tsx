"use client"

import {
  DEFAULT_THEME_ID,
  getTheme,
  listThemes,
  THEME_PREFERENCES,
  THEME_REGISTRY,
  type ThemeContract,
  type ThemeMode,
  type ThemePreference,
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
  setTheme: (theme: Theme) => void
  setThemeName: (themeName: ThemeId) => void
  toggleTheme: () => void
}

export const THEME_STORAGE_KEY = "krew-theme"
export const THEME_NAME_STORAGE_KEY = "krew-theme-name"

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
  if (typeof value === "string" && THEME_REGISTRY.has(value)) {
    return value
  }
  return THEME_REGISTRY.has(fallback) ? fallback : DEFAULT_THEME_ID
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
}: {
  storageKey?: string
  themeNameStorageKey?: string
}) {
  const validThemeIds = JSON.stringify(listThemes().map((item) => item.id))
  const defaultId = JSON.stringify(DEFAULT_THEME_ID)
  const modeKey = JSON.stringify(storageKey)
  const nameKey = JSON.stringify(themeNameStorageKey)

  const scriptSrc = `(function(){try{var r=document.documentElement;var k=${modeKey};var nk=${nameKey};var valid=${validThemeIds};var def=${defaultId};var t=localStorage.getItem(k);var s=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var d=t==="dark"||(!t&&s)||(t==="system"&&s);if(d){r.classList.add("dark");}else{r.classList.remove("dark");}var n=localStorage.getItem(nk);var name=n&&valid.indexOf(n)!==-1?n:def;r.setAttribute("data-theme",name);}catch(e){}})();`
  return <script dangerouslySetInnerHTML={{ __html: scriptSrc }} />
}

export interface ThemeProviderProps {
  children: React.ReactNode
  defaultTheme?: Theme
  defaultThemeName?: ThemeId
  storageKey?: string
  themeNameStorageKey?: string
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === "system") {
    return getSystemTheme()
  }
  return theme === "dark" ? "dark" : "light"
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultThemeName = DEFAULT_THEME_ID,
  storageKey = THEME_STORAGE_KEY,
  themeNameStorageKey = THEME_NAME_STORAGE_KEY,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme
    try {
      return parseThemePreference(
        localStorage.getItem(storageKey),
        defaultTheme
      )
    } catch {
      return defaultTheme
    }
  })

  const [themeName, setThemeNameState] = React.useState<ThemeId>(() => {
    const safeDefault = parseThemeName(defaultThemeName)
    if (typeof window === "undefined") return safeDefault
    try {
      return parseThemeName(
        localStorage.getItem(themeNameStorageKey),
        safeDefault
      )
    } catch {
      return safeDefault
    }
  })

  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(() =>
    resolveTheme(theme)
  )

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle(
        "dark",
        resolvedTheme === "dark"
      )
    }
  }, [resolvedTheme])

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", themeName)
    }
  }, [themeName])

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
      try {
        localStorage.setItem(storageKey, nextTheme)
      } catch {}

      setResolvedTheme(resolveTheme(nextTheme))
    },
    [storageKey]
  )

  const setThemeName = React.useCallback(
    (nextThemeName: ThemeId) => {
      const normalized = parseThemeName(nextThemeName)
      setThemeNameState(normalized)
      try {
        localStorage.setItem(themeNameStorageKey, normalized)
      } catch {}
    },
    [themeNameStorageKey]
  )

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }, [resolvedTheme, setTheme])

  const availableThemes = React.useMemo(() => listThemes(), [])
  const activeTheme = React.useMemo(() => getTheme(themeName), [themeName])

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      isDark: resolvedTheme === "dark",
      themeName,
      activeTheme,
      availableThemes,
      setTheme,
      setThemeName,
      toggleTheme,
    }),
    [
      theme,
      resolvedTheme,
      themeName,
      activeTheme,
      availableThemes,
      setTheme,
      setThemeName,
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
      setTheme: () => {},
      setThemeName: () => {},
      toggleTheme: () => {},
    }
  }
  return context
}
