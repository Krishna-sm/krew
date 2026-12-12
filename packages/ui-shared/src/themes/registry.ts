import type { ColorName } from "../tokens/tokens"
import type {
  HexColor,
  ResolvedThemeColors,
  ThemeContract,
  ThemeListOptions,
  ThemeMode,
  ThemeRegistry,
} from "./contract"
import { airbnbTheme } from "./presets/airbnb"
import { goibiboTheme } from "./presets/goibibo"
import { indigoTheme } from "./presets/indigo"
import { krewGreenTheme } from "./presets/krew-green"
import { oceanTheme } from "./presets/ocean"
import { violetTheme } from "./presets/violet"

export const DEFAULT_THEME_ID = "krew-green" as const

export function createThemeRegistry(
  themes: readonly ThemeContract[],
  defaultId: string = DEFAULT_THEME_ID
): ThemeRegistry {
  const firstTheme = themes[0]
  if (!firstTheme) {
    throw new Error("Theme registry requires at least one theme.")
  }

  const byId = new Map<string, ThemeContract>()
  for (const theme of themes) {
    if (byId.has(theme.id)) {
      throw new Error(`Duplicate theme id "${theme.id}" in theme registry.`)
    }
    byId.set(theme.id, theme)
  }

  const defaultTheme = byId.get(defaultId) ?? firstTheme
  const allThemes = [...themes]

  const get = (id?: string | null): ThemeContract => {
    if (!id) return defaultTheme
    return byId.get(id) ?? defaultTheme
  }

  const has = (id: string): boolean => byId.has(id)

  const list = (options?: ThemeListOptions): readonly ThemeContract[] => {
    if (!options?.status) return allThemes
    return allThemes.filter((theme) => theme.status === options.status)
  }

  const resolveColors = (
    id: string | null | undefined,
    mode: ThemeMode
  ): ResolvedThemeColors => {
    const theme = get(id)
    const resolved = {} as Record<ColorName, HexColor>
    for (const name of Object.keys(theme.colors) as ColorName[]) {
      resolved[name] = theme.colors[name][mode]
    }
    return resolved
  }

  return {
    defaultTheme,
    get,
    has,
    list,
    resolveColors,
  }
}

export const THEME_REGISTRY = createThemeRegistry([
  krewGreenTheme,
  indigoTheme,
  goibiboTheme,
  airbnbTheme,
  oceanTheme,
  violetTheme,
])

export function getTheme(id?: string | null): ThemeContract {
  return THEME_REGISTRY.get(id)
}

export function listThemes(
  options?: ThemeListOptions
): readonly ThemeContract[] {
  return THEME_REGISTRY.list(options)
}

export function resolveThemeColors(
  id: string | null | undefined,
  mode: ThemeMode
): ResolvedThemeColors {
  return THEME_REGISTRY.resolveColors(id, mode)
}
