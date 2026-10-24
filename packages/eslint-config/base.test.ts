import { ESLint } from "eslint"
import { describe, expect, it } from "vitest"
import baseConfig, { restrictedImportsRule } from "./base.js"
import nextJsConfig from "./next.js"

describe("ESLint Config (Base)", () => {
  it("defines no-restricted-imports for react-native Text with helpful guide", () => {
    expect(restrictedImportsRule["no-restricted-imports"]).toBeDefined()
    const [, config] = restrictedImportsRule["no-restricted-imports"]
    const pathRule = config.paths.find(
      (p: { name: string }) => p.name === "react-native"
    )
    expect(pathRule).toBeDefined()
    expect(pathRule.importNames).toContain("Text")
    expect(pathRule.message).toContain(
      "Import Typography from '@krew/ui-native' instead of raw Text from 'react-native'"
    )
  })

  it("fails lint when importing Text from react-native", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import { Text } from "react-native";\nexport const x = Text;\n',
      { filePath: "sample.ts" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const restrictedImportError = result.messages.find(
      (m) => m.ruleId === "no-restricted-imports"
    )
    expect(restrictedImportError).toBeDefined()
    expect(restrictedImportError?.message).toContain(
      "Import Typography from '@krew/ui-native' instead of raw Text from 'react-native'"
    )
  })

  it("passes lint when importing other safe elements like View from react-native", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import { View } from "react-native";\nexport const x = View;\n',
      { filePath: "sample.ts" }
    )

    const restrictedImportError = result.messages.find(
      (m) => m.ruleId === "no-restricted-imports"
    )
    expect(restrictedImportError).toBeUndefined()
  })

  it("fails lint when unstyled heading or paragraph elements are used on web", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: nextJsConfig,
    })

    const [result] = await eslint.lintText(
      "export default function Page() { return <p>raw unstyled text</p>; }\n",
      { filePath: "page.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const syntaxError = result.messages.find(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxError).toBeDefined()
    expect(syntaxError?.message).toContain(
      "Prefer using <Typography> from '@krew/ui'"
    )
  })
})
