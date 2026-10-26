import { ESLint } from "eslint"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import baseConfig, { restrictedImportsRule } from "./base.js"
import nextJsConfig from "./next.js"

describe("ESLint Config (Base)", () => {
  it("defines no-restricted-imports for react-native Text with helpful guide", () => {
    expect(restrictedImportsRule["no-restricted-imports"]).toBeDefined()
    const [, config] = restrictedImportsRule["no-restricted-imports"]
    const textRule = config.paths.find(
      (p: { name: string; importNames?: string[] }) =>
        p.name === "react-native" && p.importNames?.includes("Text")
    )
    expect(textRule).toBeDefined()
    expect(textRule.importNames).toContain("Text")
    expect(textRule.message).toContain(
      "Import Typography from '@krew/ui-native' instead of raw Text from 'react-native'"
    )
  })

  it("defines no-restricted-imports for react-native Button, TouchableOpacity, TouchableHighlight, and Pressable", () => {
    const [, config] = restrictedImportsRule["no-restricted-imports"]
    const buttonRule = config.paths.find(
      (p: { name: string; importNames?: string[] }) =>
        p.name === "react-native" && p.importNames?.includes("Button")
    )
    expect(buttonRule).toBeDefined()
    expect(buttonRule.importNames).toContain("Button")
    expect(buttonRule.importNames).toContain("TouchableOpacity")
    expect(buttonRule.importNames).toContain("TouchableHighlight")
    expect(buttonRule.importNames).toContain("Pressable")
    expect(buttonRule.message).toContain(
      "Import Button from '@krew/ui-native' instead of raw Button/TouchableOpacity/TouchableHighlight/Pressable from 'react-native'"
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

  it("fails lint when importing TouchableOpacity, Button, or Pressable from react-native", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import { TouchableOpacity, Button, Pressable } from "react-native";\nexport const x = { TouchableOpacity, Button, Pressable };\n',
      { filePath: "sample.ts" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const restrictedImportErrors = result.messages.filter(
      (m) => m.ruleId === "no-restricted-imports"
    )
    expect(restrictedImportErrors.length).toBe(3)
    expect(restrictedImportErrors[0]?.message).toContain(
      "Import Button from '@krew/ui-native' instead of raw Button/TouchableOpacity/TouchableHighlight/Pressable from 'react-native'"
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

  it("fails lint when raw heading or paragraph elements are used on web", async () => {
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
    expect(syntaxError?.message).toContain("Use <Typography> from '@krew/ui'")
  })

  it("fails lint in baseConfig when a raw heading or paragraph has a className", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'export const Story = () => (\n  <>\n    <h1 className="text-display-28">Title</h1>\n    <p className="text-body-14">Body</p>\n    <button type="button">Go</button>\n  </>\n)\n',
      { filePath: "story.tsx" }
    )

    const syntaxErrors = result.messages.filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxErrors).toHaveLength(3)
  })

  it("fails lint for a ui-native story importing Pressable from react-native", async () => {
    const eslint = new ESLint({
      cwd: fileURLToPath(new URL("../ui-native", import.meta.url)),
    })

    const [result] = await eslint.lintText(
      'import { Pressable } from "react-native"\nexport const x = Pressable\n',
      { filePath: "src/components/button.stories.tsx" }
    )

    expect(
      result.messages.some((m) => m.ruleId === "no-restricted-imports")
    ).toBe(true)
  })

  it("fails lint when raw button element is used on web", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: nextJsConfig,
    })

    const [result] = await eslint.lintText(
      "export default function Page() { return <button>Click me</button>; }\n",
      { filePath: "page.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const syntaxError = result.messages.find(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxError).toBeDefined()
    expect(syntaxError?.message).toContain(
      "Import and use Button from '@krew/ui' instead of raw <button> elements"
    )
  })
})
