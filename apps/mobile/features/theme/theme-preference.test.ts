import { DEFAULT_THEME_ID } from "@krew/ui-shared/themes"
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
  parseThemePreference,
  parseThemeName,
  restoreThemePreference,
  restoreThemeState,
  setThemePreference,
  setThemeName,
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
    })

    await setThemePreference("dark")
    await setThemeName(DEFAULT_THEME_ID)

    expect(storage.get(THEME_NAME_STORAGE_KEY)).toBe(DEFAULT_THEME_ID)
    expect(await restoreThemeState()).toEqual({
      preference: "dark",
      themeId: DEFAULT_THEME_ID,
    })
  })

  it("falls back to default theme when saved theme name is unknown", async () => {
    storage.set(THEME_NAME_STORAGE_KEY, "non-existent")
    expect(parseThemeName("non-existent")).toBe(DEFAULT_THEME_ID)
    expect(parseThemeName(null)).toBe(DEFAULT_THEME_ID)
    expect(parseThemeName(DEFAULT_THEME_ID)).toBe(DEFAULT_THEME_ID)
    expect(await setThemeName("non-existent")).toBe(DEFAULT_THEME_ID)
    expect((await restoreThemeState()).themeId).toBe(DEFAULT_THEME_ID)
  })
})
