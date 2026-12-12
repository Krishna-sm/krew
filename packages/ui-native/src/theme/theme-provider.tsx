import {
  DEFAULT_THEME_ID,
  getTheme,
  type HexColor,
  type ResolvedThemeColors,
  resolveThemeColors,
  type ThemeContract,
  type ThemeKrewMark,
  type ThemeMode,
} from "@krew/ui-shared/themes"
import type { ColorName } from "@krew/ui-shared/tokens"
import * as React from "react"
import { useColorScheme } from "react-native"

export interface ThemeContextValue {
  readonly theme: ThemeContract
  readonly themeId: string
  readonly mode: ThemeMode
  readonly colors: ResolvedThemeColors
  readonly krewMark: ThemeKrewMark
}

export interface ThemeProviderProps {
  readonly theme?: ThemeContract
  readonly themeId?: string | null
  readonly mode?: ThemeMode
  readonly children: React.ReactNode
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

function resolveColorsFromContract(
  theme: ThemeContract,
  mode: ThemeMode
): ResolvedThemeColors {
  const resolved = {} as Record<ColorName, HexColor>
  for (const name of Object.keys(theme.colors) as ColorName[]) {
    resolved[name] = theme.colors[name][mode]
  }
  return resolved
}

export function buildThemeValue(
  mode: ThemeMode,
  themeId?: string | null,
  customTheme?: ThemeContract
): ThemeContextValue {
  const theme = customTheme ?? getTheme(themeId)
  const colors = customTheme
    ? resolveColorsFromContract(customTheme, mode)
    : resolveThemeColors(theme.id, mode)

  return {
    theme,
    themeId: theme.id,
    mode,
    colors,
    krewMark: theme.krewMark,
  }
}

function isThemeContextValue(value: unknown): value is ThemeContextValue {
  if (!value || typeof value !== "object") return false
  const candidate = value as Partial<ThemeContextValue>
  return (
    typeof candidate.themeId === "string" &&
    (candidate.mode === "light" || candidate.mode === "dark") &&
    typeof candidate.theme === "object" &&
    candidate.theme !== null &&
    typeof candidate.colors === "object" &&
    candidate.colors !== null &&
    typeof candidate.krewMark === "object" &&
    candidate.krewMark !== null
  )
}

interface ReactInternals {
  __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
    H?: {
      useContext?: <T>(context: React.Context<T>) => T
    } | null
  }
}

function readOptionalThemeContext(): ThemeContextValue | null {
  const dispatcher = (React as unknown as ReactInternals)
    .__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?.H
  if (!dispatcher || typeof dispatcher.useContext !== "function") {
    return null
  }
  try {
    const value = dispatcher.useContext(ThemeContext)
    return isThemeContextValue(value) ? value : null
  } catch {
    return null
  }
}

export function ThemeProvider({
  theme,
  themeId,
  mode,
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme()
  const resolvedMode: ThemeMode =
    mode ?? (systemScheme === "dark" ? "dark" : "light")

  const value = React.useMemo(
    () => buildThemeValue(resolvedMode, themeId, theme),
    [resolvedMode, themeId, theme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const systemScheme = useColorScheme()
  const context = readOptionalThemeContext()
  if (context) return context

  const fallbackMode: ThemeMode = systemScheme === "dark" ? "dark" : "light"
  return buildThemeValue(fallbackMode, DEFAULT_THEME_ID)
}

export function useThemeColors(): ResolvedThemeColors {
  return useTheme().colors
}
