import { describe, expect, it } from "vitest"

import { listThemes } from "../themes/registry"
import { contrastRatio, getThemeContrastCases } from "./contrast"
import { colors } from "./tokens"

describe("WCAG 2.1 contrast verification (docs/design.md)", () => {
  const accents = ["blue", "orange", "violet", "pink"] as const

  describe("body and muted text pairs (AA normal text >= 4.5:1)", () => {
    it("body text on surface (light and dark)", () => {
      const light = contrastRatio(colors.text.light, colors.surface.light)
      const dark = contrastRatio(colors.text.dark, colors.surface.dark)
      expect(light).toBeGreaterThanOrEqual(4.5)
      expect(dark).toBeGreaterThanOrEqual(4.5)
      expect(light).toBeCloseTo(17.74, 1)
      expect(dark).toBeCloseTo(15.67, 1)
    })

    it("muted text on surface (light and dark)", () => {
      const light = contrastRatio(
        colors["text-muted"].light,
        colors.surface.light
      )
      const dark = contrastRatio(colors["text-muted"].dark, colors.surface.dark)
      expect(light).toBeGreaterThanOrEqual(4.5)
      expect(dark).toBeGreaterThanOrEqual(4.5)
      expect(light).toBeCloseTo(7.56, 1)
      expect(dark).toBeCloseTo(6.79, 1)
    })

    it("muted text on bg (light)", () => {
      const ratio = contrastRatio(colors["text-muted"].light, colors.bg.light)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
      expect(ratio).toBeCloseTo(7.09, 1)
    })

    it("muted text on brand-soft (dark)", () => {
      const ratio = contrastRatio(
        colors["text-muted"].dark,
        colors["brand-soft"].dark
      )
      expect(ratio).toBeGreaterThanOrEqual(4.5)
      expect(ratio).toBeCloseTo(6.07, 1)
    })
  })

  describe("primary button text on brand-strong (AA normal text >= 4.5:1)", () => {
    it("white text on brand-strong (light)", () => {
      const ratio = contrastRatio(
        colors.surface.light,
        colors["brand-strong"].light
      )
      expect(ratio).toBeGreaterThanOrEqual(4.5)
      expect(ratio).toBeCloseTo(7.98, 1)
    })

    it("dark bg text on brand-strong (dark)", () => {
      const ratio = contrastRatio(colors.bg.dark, colors["brand-strong"].dark)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
      expect(ratio).toBeCloseTo(6.97, 1)
    })
  })

  describe("brand-text links and labels (AA normal text >= 4.5:1)", () => {
    it("brand-text on surface (light and dark)", () => {
      const light = contrastRatio(
        colors["brand-text"].light,
        colors.surface.light
      )
      const dark = contrastRatio(colors["brand-text"].dark, colors.surface.dark)
      expect(light).toBeGreaterThanOrEqual(4.5)
      expect(dark).toBeGreaterThanOrEqual(4.5)
      expect(light).toBeCloseTo(5.36, 1)
      expect(dark).toBeCloseTo(8.03, 1)
    })

    it("brand-text on brand-soft (light)", () => {
      const ratio = contrastRatio(
        colors["brand-text"].light,
        colors["brand-soft"].light
      )
      expect(ratio).toBeGreaterThanOrEqual(4.5)
      expect(ratio).toBeCloseTo(4.8, 1)
    })
  })

  describe("accent-*-text on soft tint and surface (AA normal text >= 4.5:1)", () => {
    for (const accent of accents) {
      it(`accent-${accent}-text meets AA in light and dark`, () => {
        const fg = colors[`accent-${accent}-text`]
        for (const bg of [colors[`accent-${accent}-soft`], colors.surface]) {
          expect(contrastRatio(fg.light, bg.light)).toBeGreaterThanOrEqual(4.5)
          expect(contrastRatio(fg.dark, bg.dark)).toBeGreaterThanOrEqual(4.5)
        }
      })
    }
  })

  describe("status chips foreground on soft tint (AA normal text >= 4.5:1)", () => {
    const statuses = [
      "approved",
      "pending",
      "rejected",
      "upcoming",
      "half-day",
      "late",
      "absent",
      "holiday",
    ] as const

    for (const status of statuses) {
      it(`status-${status} meets AA contrast in light and dark`, () => {
        const fg = colors[`status-${status}`]
        const bg = colors[`status-${status}-bg`]
        const lightRatio = contrastRatio(fg.light, bg.light)
        const darkRatio = contrastRatio(fg.dark, bg.dark)
        expect(lightRatio).toBeGreaterThanOrEqual(4.5)
        expect(darkRatio).toBeGreaterThanOrEqual(4.5)
      })
    }
  })

  describe("non-text interactive elements and icons (AA non-text >= 3.0:1)", () => {
    it("brand fill/icon on surface (light)", () => {
      const ratio = contrastRatio(colors.brand.light, colors.surface.light)
      expect(ratio).toBeGreaterThanOrEqual(3.0)
      expect(ratio).toBeCloseTo(3.41, 1)
    })

    for (const accent of accents) {
      it(`accent-${accent} icon on soft tint in light and dark`, () => {
        const fg = colors[`accent-${accent}`]
        const bg = colors[`accent-${accent}-soft`]
        expect(contrastRatio(fg.light, bg.light)).toBeGreaterThanOrEqual(3.0)
        expect(contrastRatio(fg.dark, bg.dark)).toBeGreaterThanOrEqual(3.0)
      })
    }
  })

  describe("toast content in the inverse scope (the other theme's bg)", () => {
    const text = ["text", "text-muted", "brand-text"] as const
    const icons = [
      "status-approved",
      "status-upcoming",
      "status-pending",
      "status-rejected",
    ] as const
    const modes = ["light", "dark"] as const

    for (const mode of modes) {
      for (const name of text) {
        it(`${name} meets AA text contrast on bg (${mode})`, () => {
          expect(
            contrastRatio(colors[name][mode], colors.bg[mode])
          ).toBeGreaterThanOrEqual(4.5)
        })
      }

      for (const name of icons) {
        it(`${name} icon meets AA non-text contrast on bg (${mode})`, () => {
          expect(
            contrastRatio(colors[name][mode], colors.bg[mode])
          ).toBeGreaterThanOrEqual(3.0)
        })
      }
    }

    it("stands apart from the page in both themes", () => {
      expect(
        contrastRatio(colors.bg.dark, colors.bg.light)
      ).toBeGreaterThanOrEqual(3.0)
    })
  })

  describe.each(listThemes())(
    "registered theme WCAG 2.1 AA gate: $id",
    (theme) => {
      const cases = getThemeContrastCases(theme.colors)

      it.each(cases)("$label (>= $minRatio:1)", ({ fg, bg, minRatio }) => {
        expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(minRatio)
      })
    }
  )
})
