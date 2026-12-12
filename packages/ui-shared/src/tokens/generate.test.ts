import { describe, expect, it } from "vitest"

import { listThemes } from "../themes/registry"
import { outputs, staleOutputs } from "./generate"
import { colors, fonts, typography } from "./tokens"

describe("generated token files", () => {
  it("match tokens.ts — run `bun run --cwd packages/ui-shared generate:tokens` if this fails", () => {
    expect(staleOutputs()).toEqual([])
  })

  it("give every color a light and a dark value on web and native", () => {
    const [web, nativeCss, preset] = Object.values(outputs)
    const themes = listThemes()
    const expectedWebBlocks = 4 * (1 + themes.length)

    for (const name of Object.keys(colors)) {
      expect(web?.match(new RegExp(`--${name}: #`, "g"))).toHaveLength(
        expectedWebBlocks
      )
      expect(web).toContain(`--color-${name}: var(--${name});`)
      expect(nativeCss?.match(new RegExp(`--${name}: \\d`, "g"))).toHaveLength(
        2
      )
      expect(preset).toContain(
        `"${name}": "rgb(var(--${name}) / <alpha-value>)"`
      )
    }

    for (const theme of themes) {
      expect(web).toContain(`[data-theme="${theme.id}"] {`)
      expect(web).toContain(`[data-theme="${theme.id}"].dark {`)
      expect(web).toContain(`[data-theme="${theme.id}"] .inverse {`)
      expect(web).toContain(`[data-theme="${theme.id}"].dark .inverse {`)
    }
  })

  it("writes native colors as space-separated rgb channels", () => {
    const [, nativeCss] = Object.values(outputs)
    expect(nativeCss).toContain("--brand: 30 158 106;")
    expect(nativeCss).toContain("--brand: 52 200 138;")
  })

  it("emits typography and font family tokens for web and native preset", () => {
    const [web, , preset] = Object.values(outputs)
    expect(web).toContain(`--font-sans: ${fonts.web.sans};`)

    expect(preset).toBeDefined()
    const parsedPreset = JSON.parse(preset!.replace(/^[^{]+/, ""))
    expect(parsedPreset.theme.extend.fontFamily).toEqual({
      sans: [fonts.native.regular],
      regular: [fonts.native.regular],
      medium: [fonts.native.medium],
      semibold: [fonts.native.semibold],
    })
    for (const [name, t] of Object.entries(typography)) {
      expect(parsedPreset.theme.extend.fontSize[name]).toEqual([
        `${t.fontSize}px`,
        {
          lineHeight: `${t.lineHeight}px`,
          letterSpacing: `${t.letterSpacing}px`,
        },
      ])
    }
  })
})
