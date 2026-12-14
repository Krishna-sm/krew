import {
  clampRgb,
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  DEFAULT_THEME_ID,
  getTheme,
  parseCustomRgb,
  type RgbColor,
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
export const THEME_CUSTOM_RGB_STORAGE_KEY = "krew.custom-theme-rgb"

export interface RestoredThemeState {
  readonly preference: ThemePreference
  readonly themeId: string
  readonly customRgb: RgbColor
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
  if (
    typeof value === "string" &&
    (value === CUSTOM_THEME_ID || THEME_REGISTRY.has(value))
  ) {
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
  const normalized =
    themeId === CUSTOM_THEME_ID ? CUSTOM_THEME_ID : getTheme(themeId).id
  await AsyncStorage.setItem(THEME_NAME_STORAGE_KEY, normalized)
  return normalized
}

export async function setCustomThemeRgb(rgb: RgbColor): Promise<RgbColor> {
  const safeRgb = clampRgb(rgb)
  await Promise.all([
    AsyncStorage.setItem(THEME_CUSTOM_RGB_STORAGE_KEY, JSON.stringify(safeRgb)),
    AsyncStorage.setItem(THEME_NAME_STORAGE_KEY, CUSTOM_THEME_ID),
  ])
  return safeRgb
}

export async function clearUserThemeStorage(): Promise<void> {
  const remove = AsyncStorage.removeItem
  if (typeof remove !== "function") return
  await Promise.all([
    remove.call(AsyncStorage, THEME_NAME_STORAGE_KEY),
    remove.call(AsyncStorage, THEME_CUSTOM_RGB_STORAGE_KEY),
  ])
}

function safeParseRgbJson(raw: string | null): RgbColor | null {
  if (!raw) return null
  try {
    return parseCustomRgb(JSON.parse(raw))
  } catch {
    return null
  }
}

export async function restoreThemeState(): Promise<RestoredThemeState> {
  const [rawPreference, rawThemeName, rawCustomRgb] = await Promise.all([
    AsyncStorage.getItem(THEME_PREFERENCE_STORAGE_KEY),
    AsyncStorage.getItem(THEME_NAME_STORAGE_KEY),
    AsyncStorage.getItem(THEME_CUSTOM_RGB_STORAGE_KEY),
  ])
  const preference = parseThemePreference(rawPreference)
  const parsedCustomRgb = safeParseRgbJson(rawCustomRgb)
  const parsedThemeId = parseThemeName(rawThemeName)
  const themeId =
    parsedThemeId === CUSTOM_THEME_ID && !parsedCustomRgb
      ? DEFAULT_THEME_ID
      : parsedThemeId
  const customRgb = parsedCustomRgb ?? DEFAULT_CUSTOM_RGB
  colorScheme.set(preference)
  return { preference, themeId, customRgb }
}
