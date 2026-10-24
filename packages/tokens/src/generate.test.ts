import { describe, expect, it } from "vitest"
import { outputs, staleOutputs } from "./generate"
import { colors } from "./tokens"

describe("generated token files", () => {
  it("match tokens.ts — run `bun run --cwd packages/tokens generate` if this fails", () => {
    expect(staleOutputs()).toEqual([])
  })

  it("give every color a light and a dark value on web and native", () => {
    const [web, nativeCss, preset] = Object.values(outputs)
    for (const name of Object.keys(colors)) {
      expect(web?.match(new RegExp(`--${name}: #`, "g"))).toHaveLength(2)
      expect(web).toContain(`--color-${name}: var(--${name});`)
      expect(nativeCss?.match(new RegExp(`--${name}: \\d`, "g"))).toHaveLength(
        2
      )
      expect(preset).toContain(
        `"${name}": "rgb(var(--${name}) / <alpha-value>)"`
      )
    }
  })

  it("writes native colors as space-separated rgb channels", () => {
    const [, nativeCss] = Object.values(outputs)
    expect(nativeCss).toContain("--brand: 30 158 106;")
    expect(nativeCss).toContain("--brand: 52 200 138;")
  })
})
