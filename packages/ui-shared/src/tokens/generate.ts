import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import {
  buildCssVarDeclarations,
  buildWebThemeCssBlocks,
  formatCssBlock,
  hexToRgbChannels,
} from "../themes/adapters"
import { THEME_REGISTRY } from "../themes/registry"
import { colors, fonts, radius, typography } from "./tokens"

const header =
  "/* Generated from packages/ui-shared/src/tokens/tokens.ts by `bun run --cwd packages/ui-shared generate:tokens`. Do not edit. */"

const entries = Object.entries(colors)
const defaultTheme = THEME_REGISTRY.defaultTheme

const webCss = () =>
  [
    header,
    ...buildWebThemeCssBlocks(defaultTheme, {
      light: ":root",
      dark: ".dark",
      inverse: ".inverse",
      darkInverse: ".dark .inverse",
    }),
    ...THEME_REGISTRY.list().flatMap((theme) =>
      buildWebThemeCssBlocks(theme, {
        light: `[data-theme="${theme.id}"]`,
        dark: `[data-theme="${theme.id}"].dark`,
        inverse: `[data-theme="${theme.id}"] .inverse`,
        darkInverse: `[data-theme="${theme.id}"].dark .inverse`,
      })
    ),
    formatCssBlock("@theme inline", [
      ...entries.map(([name]) => `--color-${name}: var(--${name});`),
      ...Object.entries(radius).map(
        ([name, px]) => `--radius-${name}: ${px}px;`
      ),
      `--font-sans: ${fonts.web.sans};`,
      ...Object.entries(typography).flatMap(([name, t]) => [
        `--text-${name}: ${t.fontSize}px;`,
        `--text-${name}--line-height: ${t.lineHeight}px;`,
        `--text-${name}--letter-spacing: ${t.letterSpacing}px;`,
        `--text-${name}--font-weight: ${t.fontWeight};`,
      ]),
    ]),
    "",
  ].join("\n\n")

const nativeCss = () =>
  [
    header,
    formatCssBlock(
      ":root",
      buildCssVarDeclarations(defaultTheme, "light", hexToRgbChannels)
    ),
    formatCssBlock("@media (prefers-color-scheme: dark)", [
      formatCssBlock(
        ":root",
        buildCssVarDeclarations(defaultTheme, "dark", hexToRgbChannels)
      )
        .split("\n")
        .join("\n  "),
    ]),
    "",
  ].join("\n\n")

const nativePreset = () =>
  `${header}\nmodule.exports = ${JSON.stringify(
    {
      theme: {
        extend: {
          colors: Object.fromEntries(
            entries.map(([name]) => [
              name,
              `rgb(var(--${name}) / <alpha-value>)`,
            ])
          ),
          borderRadius: Object.fromEntries(
            Object.entries(radius).map(([name, px]) => [name, `${px}px`])
          ),
          fontFamily: {
            sans: [fonts.native.regular],
            regular: [fonts.native.regular],
            medium: [fonts.native.medium],
            semibold: [fonts.native.semibold],
          },
          fontSize: Object.fromEntries(
            Object.entries(typography).map(([name, t]) => [
              name,
              [
                `${t.fontSize}px`,
                {
                  lineHeight: `${t.lineHeight}px`,
                  letterSpacing: `${t.letterSpacing}px`,
                },
              ],
            ])
          ),
        },
      },
    },
    null,
    2
  )}\n`

const fromRoot = (path: string) =>
  fileURLToPath(new URL(`../../../../${path}`, import.meta.url))

export const outputs = {
  [fromRoot("packages/ui/src/styles/tokens.css")]: webCss(),
  [fromRoot("packages/ui-native/src/tokens.css")]: nativeCss(),
  [fromRoot("packages/ui-native/src/tailwind-preset.cjs")]: nativePreset(),
}

export const staleOutputs = () =>
  Object.entries(outputs)
    .filter(([path, content]) => readFileSync(path, "utf8") !== content)
    .map(([path]) => path)

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [path, content] of Object.entries(outputs))
    writeFileSync(path, content)
}
