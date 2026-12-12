import type { ColorName } from "../tokens/tokens"
import type { HexColor, ThemeContract, ThemeMode } from "./contract"

type CssVarName = `--${ColorName}`

export interface ThemeCssSelectors {
  readonly light: string
  readonly dark: string
  readonly inverse: string
  readonly darkInverse: string
}

export function hexToRgbChannels(hex: HexColor): string {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ")
}

export function formatCssBlock(
  selector: string,
  declarations: readonly string[],
  indent = ""
): string {
  return [
    `${indent}${selector} {`,
    ...declarations.map((line) => `${indent}  ${line}`),
    `${indent}}`,
  ].join("\n")
}

export function buildCssVarDeclarations(
  theme: ThemeContract,
  mode: ThemeMode,
  formatValue: (hex: HexColor) => string
): string[] {
  return (Object.keys(theme.colors) as ColorName[]).map(
    (name) => `--${name}: ${formatValue(theme.colors[name][mode])};`
  )
}

function mapThemeCssVars<T extends string>(
  theme: ThemeContract,
  mode: ThemeMode,
  formatValue: (hex: HexColor) => T
): Readonly<Record<CssVarName, T>> {
  const vars = {} as Record<CssVarName, T>
  for (const name of Object.keys(theme.colors) as ColorName[]) {
    vars[`--${name}`] = formatValue(theme.colors[name][mode])
  }
  return vars
}

export function toWebCssVarMap(
  theme: ThemeContract,
  mode: ThemeMode
): Readonly<Record<CssVarName, HexColor>> {
  return mapThemeCssVars(theme, mode, (hex) => hex)
}

export function toNativeRgbVarMap(
  theme: ThemeContract,
  mode: ThemeMode
): Readonly<Record<CssVarName, string>> {
  return mapThemeCssVars(theme, mode, hexToRgbChannels)
}

export function buildWebThemeCssBlocks(
  theme: ThemeContract,
  selectors: ThemeCssSelectors
): string[] {
  const formatHex = (hex: HexColor) => hex
  return [
    formatCssBlock(
      selectors.light,
      buildCssVarDeclarations(theme, "light", formatHex)
    ),
    formatCssBlock(
      selectors.dark,
      buildCssVarDeclarations(theme, "dark", formatHex)
    ),
    formatCssBlock(
      selectors.inverse,
      buildCssVarDeclarations(theme, "dark", formatHex)
    ),
    formatCssBlock(
      selectors.darkInverse,
      buildCssVarDeclarations(theme, "light", formatHex)
    ),
  ]
}
