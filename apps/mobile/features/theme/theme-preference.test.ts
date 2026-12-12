import {
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_RGB,
  DEFAULT_THEME_ID,
} from "@krew/ui-shared/themes"
import { beforeEach, describe, expect, it, vi } from "vitest"

const storage = new Map<string, string>()
const setColorScheme = vi.fn()

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: async (key: string) => storage.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      storage.set(key, value)
    },
  },
}))

vi.mock("nativewind", () => ({
  colorScheme: { set: (value: string) => setColorScheme(value) },
}))

const {
  THEME_PREFERENCE_STORAGE_KEY,
  THEME_NAME_STORAGE_KEY,
  THEME_CUSTOM_RGB_STORAGE_KEY,
  parseThemePreference,
  parseThemeName,
  restoreThemePreference,
  restoreThemeState,
  setThemePreference,
  setThemeName,
  setCustomThemeRgb,
} = await import("./theme-preference")

describe("theme preference", () => {
  beforeEach(() => {
    storage.clear()
    setColorScheme.mockClear()
  })

  it("follows the system when nothing is saved", async () => {
    expect(await restoreThemePreference()).toBe("system")
    expect(setColorScheme).toHaveBeenCalledWith("system")
  })

  it("restores and applies a saved preference", async () => {
    storage.set(THEME_PREFERENCE_STORAGE_KEY, "dark")

    expect(await restoreThemePreference()).toBe("dark")
    expect(setColorScheme).toHaveBeenCalledWith("dark")
  })

  it("applies and saves a new preference so a restart restores it", async () => {
    await setThemePreference("light")
    expect(setColorScheme).toHaveBeenLastCalledWith("light")

    setColorScheme.mockClear()
    expect(await restoreThemePreference()).toBe("light")
    expect(setColorScheme).toHaveBeenCalledWith("light")
  })

  it("treats an unknown saved value as system", () => {
    expect(parseThemePreference("sepia")).toBe("system")
    expect(parseThemePreference(undefined)).toBe("system")
    expect(parseThemePreference("dark")).toBe("dark")
  })

  it("persists and restores theme name alongside preference", async () => {
    expect(await restoreThemeState()).toEqual({
      preference: "system",
      themeId: DEFAULT_THEME_ID,
      customRgb: DEFAULT_CUSTOM_RGB,
    })

    await setThemePreference("dark")
    await setThemeName("goibibo")

    expect(storage.get(THEME_NAME_STORAGE_KEY)).toBe("goibibo")
    expect(await restoreThemeState()).toEqual({
      preference: "dark",
      themeId: "goibibo",
      customRgb: DEFAULT_CUSTOM_RGB,
    })
  })

  it("persists and restores custom RGB theme state cleanly", async () => {
    await setCustomThemeRgb({ r: 225, g: 29, b: 72 })
    expect(storage.get(THEME_NAME_STORAGE_KEY)).toBe(CUSTOM_THEME_ID)
    expect(storage.get(THEME_CUSTOM_RGB_STORAGE_KEY)).toBe(
      JSON.stringify({ r: 225, g: 29, b: 72 })
    )

    expect(await restoreThemeState()).toEqual({
      preference: "system",
      themeId: CUSTOM_THEME_ID,
      customRgb: { r: 225, g: 29, b: 72 },
    })
  })

  it("falls back to default theme when saved theme name is unknown or custom RGB is missing", async () => {
    storage.set(THEME_NAME_STORAGE_KEY, "non-existent")
    expect(parseThemeName("non-existent")).toBe(DEFAULT_THEME_ID)
    expect(parseThemeName(null)).toBe(DEFAULT_THEME_ID)
    expect(parseThemeName("airbnb")).toBe("airbnb")
    expect(parseThemeName("ocean")).toBe("ocean")
    expect(parseThemeName("violet")).toBe("violet")
    expect(parseThemeName(CUSTOM_THEME_ID)).toBe(CUSTOM_THEME_ID)
    expect(await setThemeName("non-existent")).toBe(DEFAULT_THEME_ID)
    expect((await restoreThemeState()).themeId).toBe(DEFAULT_THEME_ID)

    storage.set(THEME_NAME_STORAGE_KEY, CUSTOM_THEME_ID)
    storage.delete(THEME_CUSTOM_RGB_STORAGE_KEY)
    expect((await restoreThemeState()).themeId).toBe(DEFAULT_THEME_ID)
  })
})
