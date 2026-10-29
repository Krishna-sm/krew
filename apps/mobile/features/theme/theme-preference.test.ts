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
  parseThemePreference,
  restoreThemePreference,
  setThemePreference,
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
})
