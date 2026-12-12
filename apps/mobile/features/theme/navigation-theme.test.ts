import { DEFAULT_THEME_ID, resolveThemeColors } from "@krew/ui-shared/themes"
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

  it("falls back safely to the default theme for unknown theme ids", () => {
    expect(navigationTheme("light", "unknown-theme")).toEqual(
      navigationTheme("light", DEFAULT_THEME_ID)
    )
  })
})
