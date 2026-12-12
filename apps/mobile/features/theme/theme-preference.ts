import {
  DEFAULT_THEME_ID,
  getTheme,
  THEME_PREFERENCES,
  THEME_REGISTRY,
  type ThemeMode,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { colorScheme } from "nativewind"

export { THEME_PREFERENCES, type ThemePreference }

export const THEME_PREFERENCE_STORAGE_KEY = "krew.theme-preference"
export const THEME_NAME_STORAGE_KEY = "krew.theme-name"

export interface RestoredThemeState {
  readonly preference: ThemePreference
  readonly themeId: string
}

export function parseThemePreference(value: unknown): ThemePreference {
  return (
    THEME_PREFERENCES.find((preference) => preference === value) ?? "system"
  )
}

export function resolveThemeMode(
  preference: ThemePreference,
  systemScheme: string | null | undefined
): ThemeMode {
  if (preference === "light" || preference === "dark") {
    return preference
  }
  return systemScheme === "dark" ? "dark" : "light"
}

export function parseThemeName(value: unknown): string {
  if (typeof value === "string" && THEME_REGISTRY.has(value)) {
    return value
  }
  return DEFAULT_THEME_ID
}

export async function restoreThemePreference(): Promise<ThemePreference> {
  const preference = parseThemePreference(
    await AsyncStorage.getItem(THEME_PREFERENCE_STORAGE_KEY)
  )
  colorScheme.set(preference)
  return preference
}

export async function setThemePreference(
  preference: ThemePreference
): Promise<void> {
  colorScheme.set(preference)
  await AsyncStorage.setItem(THEME_PREFERENCE_STORAGE_KEY, preference)
}

export async function setThemeName(themeId: string): Promise<string> {
  const normalized = getTheme(themeId).id
  await AsyncStorage.setItem(THEME_NAME_STORAGE_KEY, normalized)
  return normalized
}

export async function restoreThemeState(): Promise<RestoredThemeState> {
  const [rawPreference, rawThemeName] = await Promise.all([
    AsyncStorage.getItem(THEME_PREFERENCE_STORAGE_KEY),
    AsyncStorage.getItem(THEME_NAME_STORAGE_KEY),
  ])
  const preference = parseThemePreference(rawPreference)
  const themeId = parseThemeName(rawThemeName)
  colorScheme.set(preference)
  return { preference, themeId }
}
