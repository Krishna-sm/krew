import { describe, expect, it } from "vitest"

import {
  buildWebThemeCssBlocks,
  hexToRgbChannels,
  toNativeRgbVarMap,
  toWebCssVarMap,
} from "./adapters"
import { airbnbTheme } from "./presets/airbnb"
import { goibiboTheme } from "./presets/goibibo"
import { indigoTheme } from "./presets/indigo"
import { krewGreenTheme } from "./presets/krew-green"
import { oceanTheme } from "./presets/ocean"
import { violetTheme } from "./presets/violet"

describe("theme adapters", () => {
  it("converts hex colors to space-separated RGB channels", () => {
    expect(hexToRgbChannels("#1e9e6a")).toBe("30 158 106")
    expect(hexToRgbChannels("#34c88a")).toBe("52 200 138")
    expect(hexToRgbChannels("#000000")).toBe("0 0 0")
  })

  it("builds web hex and native RGB variable maps for krew-green and indigo", () => {
    const webLight = toWebCssVarMap(krewGreenTheme, "light")
    const nativeDark = toNativeRgbVarMap(krewGreenTheme, "dark")
    const indigoNativeLight = toNativeRgbVarMap(indigoTheme, "light")

    expect(webLight["--brand"]).toBe("#1e9e6a")
    expect(nativeDark["--brand"]).toBe("52 200 138")
    expect(indigoNativeLight["--brand"]).toBe("79 70 229")
    expect(indigoNativeLight["--bg"]).toBe("248 250 252")
    expect(toWebCssVarMap(goibiboTheme, "light")["--brand"]).toBe("#e25500")
    expect(toWebCssVarMap(airbnbTheme, "light")["--brand"]).toBe("#d91b42")
    expect(toWebCssVarMap(oceanTheme, "light")["--brand"]).toBe("#0284c7")
    expect(toWebCssVarMap(violetTheme, "light")["--brand"]).toBe("#7c3aed")
  })

  it("formats light, dark, and inverse CSS selector blocks", () => {
    const blocks = buildWebThemeCssBlocks(krewGreenTheme, {
      light: '[data-theme="krew-green"]',
      dark: '[data-theme="krew-green"].dark',
      inverse: '[data-theme="krew-green"] .inverse',
      darkInverse: '[data-theme="krew-green"].dark .inverse',
    })

    expect(blocks).toHaveLength(4)
    expect(blocks[0]).toContain('[data-theme="krew-green"] {')
    expect(blocks[0]).toContain("  --brand: #1e9e6a;")
    expect(blocks[1]).toContain('[data-theme="krew-green"].dark {')
    expect(blocks[1]).toContain("  --brand: #34c88a;")
    expect(blocks[2]).toContain('[data-theme="krew-green"] .inverse {')
    expect(blocks[3]).toContain('[data-theme="krew-green"].dark .inverse {')
  })
})
