import { colors } from "@krew/ui-shared/tokens"
import { describe, expect, it, vi } from "vitest"

import { navigationTheme } from "./navigation-theme"

vi.mock("expo-router", () => ({
  DefaultTheme: { dark: false, colors: { notification: "red" } },
  DarkTheme: { dark: true, colors: { notification: "red" } },
}))

describe("navigationTheme", () => {
  it.each(["light", "dark"] as const)(
    "paints %s screens and cards with the app background, never white",
    (scheme) => {
      const theme = navigationTheme(scheme)

      expect(theme.dark).toBe(scheme === "dark")
      expect(theme.colors).toMatchObject({
        background: colors.bg[scheme],
        card: colors.bg[scheme],
        text: colors.text[scheme],
        border: colors.border[scheme],
        primary: colors.brand[scheme],
        notification: "red",
      })
    }
  )
})
