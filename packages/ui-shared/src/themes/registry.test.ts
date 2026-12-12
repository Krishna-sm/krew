import { describe, expect, it } from "vitest"

import { extendTheme } from "./factory"
import { airbnbTheme } from "./presets/airbnb"
import { goibiboTheme } from "./presets/goibibo"
import { indigoTheme } from "./presets/indigo"
import { krewGreenTheme } from "./presets/krew-green"
import { oceanTheme } from "./presets/ocean"
import { violetTheme } from "./presets/violet"
import {
  createThemeRegistry,
  DEFAULT_THEME_ID,
  getTheme,
  listThemes,
  resolveThemeColors,
} from "./registry"

describe("theme registry", () => {
  it("exposes krew-green as default and includes indigo, goibibo, airbnb, ocean, and violet", () => {
    expect(DEFAULT_THEME_ID).toBe("krew-green")
    expect(getTheme()).toBe(krewGreenTheme)
    expect(getTheme("krew-green")).toBe(krewGreenTheme)
    expect(getTheme("indigo")).toBe(indigoTheme)
    expect(getTheme("goibibo")).toBe(goibiboTheme)
    expect(getTheme("airbnb")).toBe(airbnbTheme)
    expect(getTheme("ocean")).toBe(oceanTheme)
    expect(getTheme("violet")).toBe(violetTheme)
    expect(listThemes()).toEqual([
      krewGreenTheme,
      indigoTheme,
      goibiboTheme,
      airbnbTheme,
      oceanTheme,
      violetTheme,
    ])
  })

  it("falls back safely to default theme on unknown, null, or empty ids", () => {
    expect(getTheme("non-existent")).toBe(krewGreenTheme)
    expect(getTheme(null)).toBe(krewGreenTheme)
    expect(getTheme("")).toBe(krewGreenTheme)
  })

  it("filters themes by status and resolves mode colors", () => {
    const previewTheme = extendTheme(krewGreenTheme, {
      id: "preview-indigo",
      label: "Preview Indigo",
      description: "Preview theme",
      status: "preview",
      colors: { brand: { light: "#4f46e5", dark: "#818cf8" } },
    })

    const registry = createThemeRegistry([krewGreenTheme, previewTheme])
    expect(registry.has("preview-indigo")).toBe(true)
    expect(registry.list()).toHaveLength(2)
    expect(registry.list({ status: "stable" })).toEqual([krewGreenTheme])
    expect(registry.list({ status: "preview" })).toEqual([previewTheme])

    expect(registry.resolveColors("preview-indigo", "light").brand).toBe(
      "#4f46e5"
    )
    expect(registry.resolveColors("preview-indigo", "dark").brand).toBe(
      "#818cf8"
    )
    expect(resolveThemeColors("krew-green", "light").brand).toBe(
      krewGreenTheme.colors.brand.light
    )
    expect(resolveThemeColors("indigo", "light").brand).toBe(
      indigoTheme.colors.brand.light
    )
    expect(resolveThemeColors("indigo", "dark").brand).toBe(
      indigoTheme.colors.brand.dark
    )
  })

  it("rejects empty registries and duplicate theme ids", () => {
    expect(() => createThemeRegistry([])).toThrow(/at least one theme/)
    expect(() => createThemeRegistry([krewGreenTheme, krewGreenTheme])).toThrow(
      /Duplicate theme id/
    )
  })
})
