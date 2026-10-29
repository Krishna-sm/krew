import AsyncStorage from "@react-native-async-storage/async-storage"
import { colorScheme } from "nativewind"

export const THEME_PREFERENCES = ["system", "light", "dark"] as const

export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export const THEME_PREFERENCE_STORAGE_KEY = "krew.theme-preference"

export function parseThemePreference(value: unknown): ThemePreference {
  return (
    THEME_PREFERENCES.find((preference) => preference === value) ?? "system"
  )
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
