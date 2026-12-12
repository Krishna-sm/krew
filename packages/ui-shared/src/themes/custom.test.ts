import { describe, expect, it } from "vitest"

import { contrastRatio, getThemeContrastCases } from "../tokens/contrast"
import {
  clampRgb,
  createCustomThemeFromRgb,
  CUSTOM_THEME_ID,
  CUSTOM_THEME_TONES,
  DEFAULT_CUSTOM_RGB,
  generateRgbFromPreference,
  parseCustomRgb,
  rgbToHex,
} from "./custom"

describe("custom RGB theme generator", () => {
  it("clamps and formats RGB values cleanly", () => {
    expect(clampRgb({ r: -10, g: 128.4, b: 999 })).toEqual({
      r: 0,
      g: 128,
      b: 255,
    })
    expect(rgbToHex({ r: 14, g: 165, b: 233 })).toBe("#0ea5e9")
    expect(parseCustomRgb({ r: 10, g: 20, b: 30 })).toEqual({
      r: 10,
      g: 20,
      b: 30,
    })
    expect(parseCustomRgb({ r: "bad" })).toBeNull()
    expect(parseCustomRgb(null, DEFAULT_CUSTOM_RGB)).toEqual(DEFAULT_CUSTOM_RGB)
  })

  it.each([
    { r: 0, g: 0, b: 0 },
    { r: 255, g: 255, b: 255 },
    { r: 255, g: 0, b: 0 },
    { r: 0, g: 255, b: 0 },
    { r: 0, g: 0, b: 255 },
    { r: 255, g: 255, b: 0 },
    { r: 0, g: 255, b: 255 },
    { r: 255, g: 0, b: 255 },
    { r: 128, g: 128, b: 128 },
    DEFAULT_CUSTOM_RGB,
  ])("guarantees WCAG 2.1 AA contrast for edge RGB($r, $g, $b)", (edgeRgb) => {
    const customTheme = createCustomThemeFromRgb(edgeRgb)
    expect(customTheme.id).toBe(CUSTOM_THEME_ID)

    const cases = getThemeContrastCases(customTheme.colors)
    for (const testCase of cases) {
      expect(contrastRatio(testCase.fg, testCase.bg)).toBeGreaterThanOrEqual(
        testCase.minRatio
      )
    }
  })

  it.each(CUSTOM_THEME_TONES)(
    "generates WCAG 2.1 AA palettes across %s RGB preference samples",
    (tone) => {
      let seed = 0.13
      const deterministicRoll = () => {
        seed = (seed * 9301 + 49297) % 233280
        return seed / 233280
      }

      for (let i = 0; i < 8; i++) {
        const rgb = generateRgbFromPreference(tone, deterministicRoll)
        const theme = createCustomThemeFromRgb(rgb)
        for (const testCase of getThemeContrastCases(theme.colors)) {
          expect(
            contrastRatio(testCase.fg, testCase.bg)
          ).toBeGreaterThanOrEqual(testCase.minRatio)
        }
      }
    }
  )
})
