import {
  createCustomThemeFromRgb,
  DEFAULT_THEME_ID,
  resolveThemeColors,
} from "@krew/ui-shared/themes"
import { describe, expect, it, vi } from "vitest"

import { navigationTheme } from "./navigation-theme"

vi.mock("expo-router", () => ({
  DefaultTheme: { dark: false, colors: { notification: "red" } },
  DarkTheme: { dark: true, colors: { notification: "red" } },
}))

describe("navigationTheme", () => {
  it.each(["light", "dark"] as const)(
    "paints %s screens and cards with the active theme colors",
    (scheme) => {
      const resolved = resolveThemeColors(DEFAULT_THEME_ID, scheme)
      const theme = navigationTheme(scheme, DEFAULT_THEME_ID)

      expect(theme.dark).toBe(scheme === "dark")
      expect(theme.colors).toMatchObject({
        background: resolved.bg,
        card: resolved.bg,
        text: resolved.text,
        border: resolved.border,
        primary: resolved.brand,
        notification: "red",
      })
    }
  )

  it.each(["light", "dark"] as const)(
    "paints %s screens and cards with indigo theme colors when selected",
    (scheme) => {
      const resolved = resolveThemeColors("indigo", scheme)
      const theme = navigationTheme(scheme, "indigo")

      expect(theme.dark).toBe(scheme === "dark")
      expect(theme.colors).toMatchObject({
        background: resolved.bg,
        card: resolved.bg,
        text: resolved.text,
        border: resolved.border,
        primary: resolved.brand,
        notification: "red",
      })
    }
  )

  it.each(["goibibo", "airbnb", "ocean", "violet"] as const)(
    "paints navigation screens with %s preset colors",
    (themeId) => {
      const resolved = resolveThemeColors(themeId, "dark")
      const theme = navigationTheme("dark", themeId)
      expect(theme.colors.primary).toBe(resolved.brand)
      expect(theme.colors.background).toBe(resolved.bg)
    }
  )

  it("accepts a custom ThemeContract directly", () => {
    const custom = createCustomThemeFromRgb({ r: 234, g: 88, b: 12 })
    const theme = navigationTheme("light", custom)
    expect(theme.colors.primary).toBe(custom.colors.brand.light)
    expect(theme.colors.background).toBe(custom.colors.bg.light)
  })

  it("falls back safely to the default theme for unknown theme ids", () => {
    expect(navigationTheme("light", "unknown-theme")).toEqual(
      navigationTheme("light", DEFAULT_THEME_ID)
    )
  })
})
