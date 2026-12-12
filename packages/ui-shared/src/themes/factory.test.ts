import { describe, expect, it } from "vitest"

import { colors, krewMark } from "../tokens/tokens"
import {
  assertValidHex,
  createThemeFactory,
  extendTheme,
  isHexColor,
} from "./factory"
import { krewGreenTheme, themeFactory } from "./presets/krew-green"

describe("theme factory", () => {
  it("exposes krew-green as the default base theme", () => {
    expect(krewGreenTheme.id).toBe("krew-green")
    expect(krewGreenTheme.status).toBe("stable")
    expect(krewGreenTheme.colors.brand).toEqual(colors.brand)
    expect(krewGreenTheme.krewMark).toEqual(krewMark)
  })

  it("extends base theme with single-mode partial overrides without mutating base", () => {
    const derived = themeFactory.extend({
      id: "midnight-slate",
      label: "Midnight Slate",
      description: "Test derived theme",
      colors: {
        brand: { light: "#4f46e5" },
        bg: { dark: "#05070e" },
      },
    })

    expect(derived.extends).toBe("krew-green")
    expect(derived.status).toBe("preview")
    expect(derived.colors.brand).toEqual({
      light: "#4f46e5",
      dark: colors.brand.dark,
    })
    expect(derived.colors.bg).toEqual({
      light: colors.bg.light,
      dark: "#05070e",
    })
    expect(derived.colors["status-approved"]).toEqual(colors["status-approved"])
    expect(krewGreenTheme.colors.brand.light).toBe(colors.brand.light)
    expect(krewGreenTheme.colors.bg.dark).toBe(colors.bg.dark)
  })

  it("auto-derives krewMark from merged tokens and respects explicit overrides", () => {
    const autoMark = extendTheme(krewGreenTheme, {
      id: "auto-mark",
      label: "Auto Mark",
      description: "Derives mark from merged brand tokens",
      colors: {
        brand: { dark: "#818cf8" },
        "brand-strong": { light: "#3730a3" },
      },
    })

    expect(autoMark.krewMark).toEqual({
      background: "#3730a3",
      letter: colors.surface.light,
      dot: "#818cf8",
    })

    const explicitMark = extendTheme(krewGreenTheme, {
      id: "fixed-mark",
      label: "Fixed Mark",
      description: "Keeps custom krewMark",
      colors: {
        "brand-strong": { light: "#3730a3" },
      },
      krewMark: { background: "#0f5c43" },
    })

    expect(explicitMark.krewMark.background).toBe("#0f5c43")
  })

  it("supports chained extension from another derived theme", () => {
    const baseIndigo = createThemeFactory(krewGreenTheme).extend({
      id: "indigo-base",
      label: "Indigo Base",
      description: "Base indigo",
      colors: {
        brand: { light: "#4f46e5", dark: "#818cf8" },
      },
    })

    const deepIndigo = extendTheme(baseIndigo, {
      id: "deep-indigo",
      label: "Deep Indigo",
      description: "Extends indigo-base",
      colors: {
        bg: { dark: "#05070e" },
      },
    })

    expect(deepIndigo.extends).toBe("indigo-base")
    expect(deepIndigo.colors.brand).toEqual({
      light: "#4f46e5",
      dark: "#818cf8",
    })
    expect(deepIndigo.colors.bg.dark).toBe("#05070e")
  })

  it("validates hex colors and theme ids", () => {
    expect(isHexColor("#1e9e6a")).toBe(true)
    expect(isHexColor("#FFF")).toBe(false)
    expect(isHexColor("1e9e6a")).toBe(false)
    expect(() => assertValidHex("#123", "test")).toThrow(/Invalid hex color/)

    expect(() =>
      themeFactory.extend({
        id: "bad-hex",
        label: "Bad Hex",
        description: "Invalid shorthand hex",
        colors: { brand: { light: "#fff" } },
      })
    ).toThrow(/Invalid hex color/)

    expect(() =>
      themeFactory.extend({
        id: "Bad ID!",
        label: "Bad ID",
        description: "Invalid id characters",
      })
    ).toThrow(/Invalid theme id/)
  })
})
