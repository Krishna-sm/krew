import { beforeEach, describe, expect, it, vi } from "vitest"

import { useDarkThemeSwitch } from "./use-dark-theme-switch"

const mocks = vi.hoisted(() => ({
  scheme: "light" as "light" | "dark" | null,
  setThemePreference: vi.fn(),
}))

vi.mock("react-native", () => ({
  useColorScheme: () => mocks.scheme,
}))

vi.mock("../theme-preference", () => ({
  setThemePreference: mocks.setThemePreference,
}))

describe("useDarkThemeSwitch", () => {
  beforeEach(() => {
    mocks.setThemePreference.mockReset().mockResolvedValue(undefined)
  })

  it.each([
    ["dark", true],
    ["light", false],
    [null, false],
  ] as const)(
    "shows the switch as %s → %s from the theme on screen, whatever the stored preference",
    (scheme, expected) => {
      mocks.scheme = scheme
      expect(useDarkThemeSwitch().isDark).toBe(expected)
    }
  )

  it.each([
    [true, "dark"],
    [false, "light"],
  ] as const)("stores %s as %s", async (dark, preference) => {
    await useDarkThemeSwitch().setDark(dark)
    expect(mocks.setThemePreference).toHaveBeenCalledWith(preference)
  })
})
