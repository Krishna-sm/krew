import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { colors, fonts, radius, typography } from "./tokens"

type Mode = "light" | "dark"

const header =
  "/* Generated from packages/ui-shared/src/tokens/tokens.ts by `bun run --cwd packages/ui-shared generate:tokens`. Do not edit. */"

const entries = Object.entries(colors)

const channels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ")

const block = (selector: string, lines: string[], indent = "") =>
  [
    `${indent}${selector} {`,
    ...lines.map((l) => `${indent}  ${l}`),
    `${indent}}`,
  ].join("\n")

const vars = (mode: Mode, format: (hex: string) => string) =>
  entries.map(([name, value]) => `--${name}: ${format(value[mode])};`)

const webCss = () =>
  [
    header,
    block(
      ":root",
      vars("light", (hex) => hex)
    ),
    block(
      ".dark",
      vars("dark", (hex) => hex)
    ),
    block(
      ".inverse",
      vars("dark", (hex) => hex)
    ),
    block(
      ".dark .inverse",
      vars("light", (hex) => hex)
    ),
    block("@theme inline", [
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
    block(":root", vars("light", channels)),
    block("@media (prefers-color-scheme: dark)", [
      block(":root", vars("dark", channels)).split("\n").join("\n  "),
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
