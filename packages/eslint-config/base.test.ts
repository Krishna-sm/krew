import { ESLint } from "eslint"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import baseConfig, {
  noHardcodedStringsRule,
  noHardcodedStringsSelectors,
  restrictedImportsRule,
  uiRestrictedSyntaxRule,
} from "./base.js"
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
      "Import Typography from '@krew/ui-native/components/typography' instead of raw Text from 'react-native'"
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
      "Import Button from '@krew/ui-native/components/button' instead of raw Button/TouchableOpacity/TouchableHighlight/Pressable from 'react-native'"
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
      "Import Typography from '@krew/ui-native/components/typography' instead of raw Text from 'react-native'"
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
      "Import Button from '@krew/ui-native/components/button' instead of raw Button/TouchableOpacity/TouchableHighlight/Pressable from 'react-native'"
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
    expect(syntaxError?.message).toContain(
      "Use <Typography> from '@krew/ui/components/typography'"
    )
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
      "Import and use Button from '@krew/ui/components/button' instead of raw <button> elements"
    )
  })

  it("defines no-restricted-imports for react-native Alert", () => {
    const [, config] = restrictedImportsRule["no-restricted-imports"]
    const alertRule = config.paths.find(
      (p: { name: string; importNames?: string[] }) =>
        p.name === "react-native" && p.importNames?.includes("Alert")
    )
    expect(alertRule).toBeDefined()
    expect(alertRule.importNames).toContain("Alert")
    expect(alertRule.message).toContain(
      "Import Alert from '@krew/ui-native/components/alert' instead of Alert from 'react-native'"
    )
  })

  it("fails lint with an error when importing Alert from react-native", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import { Alert } from "react-native";\nexport const x = Alert;\n',
      { filePath: "sample.ts" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const error = result.messages.find(
      (m) => m.ruleId === "no-restricted-imports"
    )
    expect(error).toBeDefined()
    expect(error?.severity).toBe(2)
    expect(error?.message).toContain(
      "Import Alert from '@krew/ui-native/components/alert' instead of Alert from 'react-native'"
    )
  })

  it("fails lint with an error when using window.alert, window.confirm or window.prompt on web", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: nextJsConfig,
    })

    const [result] = await eslint.lintText(
      'export function test() {\n  window.alert("Notice");\n  const ok = window.confirm("Sure?");\n  const val = window.prompt("Name?");\n  return { ok, val };\n}\n',
      { filePath: "page.tsx" }
    )

    expect(result.errorCount).toBe(3)
    const syntaxErrors = result.messages.filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxErrors).toHaveLength(3)
    expect(syntaxErrors.every((e) => e.severity === 2)).toBe(true)
    expect(syntaxErrors[0]?.message).toContain(
      "Use Alert from '@krew/ui/components/alert' instead of window.alert, window.confirm or window.prompt"
    )
  })

  it("fails lint with an error when calling alert(), confirm() or prompt() directly", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'export function test() {\n  alert("Notice");\n  confirm("Sure?");\n  prompt("Name?");\n}\n',
      { filePath: "sample.ts" }
    )

    expect(result.errorCount).toBeGreaterThanOrEqual(3)
    const syntaxErrors = result.messages.filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxErrors).toHaveLength(3)
    expect(syntaxErrors.every((e) => e.severity === 2)).toBe(true)
    expect(syntaxErrors[0]?.message).toContain(
      "Use Alert from '@krew/ui/components/alert' instead of alert(), confirm() or prompt()"
    )
  })

  it("fails lint when importing from package root @krew/ui, @krew/ui-native, or @krew/ui-shared", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    for (const pkg of ["@krew/ui", "@krew/ui-native", "@krew/ui-shared"]) {
      const [result] = await eslint.lintText(
        `import { Something } from "${pkg}";\nexport const x = Something;\n`,
        { filePath: "sample.ts" }
      )

      expect(result.errorCount).toBeGreaterThan(0)
      const error = result.messages.find(
        (m) => m.ruleId === "no-restricted-imports"
      )
      expect(error).toBeDefined()
      expect(error?.message).toContain("Import from the specific subpath")
    }
  })

  it("fails lint when importing forwardRef from react", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import { forwardRef } from "react";\nexport const x = forwardRef;\n',
      { filePath: "sample.ts" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const error = result.messages.find(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(error).toBeDefined()
    expect(error?.message).toContain(
      "React.forwardRef is deprecated in React 19. Accept ref directly as a component prop."
    )
  })

  it("fails lint when using React.forwardRef or forwardRef directly", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [resReactForwardRef] = await eslint.lintText(
      'import * as React from "react";\nexport const Box = React.forwardRef(() => null);\n',
      { filePath: "sample.tsx" }
    )
    expect(
      resReactForwardRef.messages.some(
        (m) =>
          m.ruleId === "no-restricted-syntax" &&
          m.message.includes("React.forwardRef is deprecated in React 19")
      )
    ).toBe(true)

    const [resDirectForwardRef] = await eslint.lintText(
      "declare const forwardRef: any;\nexport const Box = forwardRef(() => null);\n",
      { filePath: "sample.tsx" }
    )
    expect(
      resDirectForwardRef.messages.some(
        (m) =>
          m.ruleId === "no-restricted-syntax" &&
          m.message.includes("React.forwardRef is deprecated in React 19")
      )
    ).toBe(true)
  })

  it("fails lint when using React.ForwardRefExoticComponent type", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import * as React from "react";\nexport type BoxComponent = React.ForwardRefExoticComponent<unknown>;\n',
      { filePath: "sample.tsx" }
    )
    expect(
      result.messages.some(
        (m) =>
          m.ruleId === "no-restricted-syntax" &&
          m.message.includes("React.forwardRef is deprecated in React 19")
      )
    ).toBe(true)
  })

  it("passes lint when accepting ref directly as a prop in React 19 style", async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })

    const [result] = await eslint.lintText(
      'import * as React from "react";\ninterface BoxProps { ref?: React.Ref<HTMLDivElement>; title?: string }\nexport function Box({ ref, title }: BoxProps) { return <div ref={ref}>{title}</div>; }\n',
      { filePath: "sample.tsx" }
    )
    expect(
      result.messages.filter(
        (m) =>
          m.ruleId === "no-restricted-imports" ||
          m.ruleId === "no-restricted-syntax"
      )
    ).toEqual([])
  })
})

describe("ESLint Config (Image is the only image)", () => {
  const lintBase = async (code: string) => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })
    const [result] = await eslint.lintText(code, { filePath: "sample.tsx" })
    return result.messages
      .filter(
        (m) =>
          m.ruleId === "no-restricted-imports" ||
          m.ruleId === "no-restricted-syntax"
      )
      .map((m) => m.message)
  }

  const workspaceDir = (path: string) =>
    fileURLToPath(new URL(path, import.meta.url))

  it.each([
    'import { Image } from "react-native"\nexport const x = Image\n',
    'import { ImageBackground } from "react-native"\nexport const x = ImageBackground\n',
    'import { Image } from "expo-image"\nexport const x = Image\n',
  ])("blocks a raw native image import: %s", async (code) => {
    const messages = await lintBase(code)
    expect(messages).toHaveLength(1)
    expect(messages[0]).toContain(
      "Use Image from '@krew/ui-native/components/image'"
    )
  })

  it.each([
    'import NextImage from "next/image"\nexport const x = NextImage\n',
    'import LegacyImage from "next/legacy/image"\nexport const x = LegacyImage\n',
  ])("blocks next/image outside the web Image component: %s", async (code) => {
    const messages = await lintBase(code)
    expect(messages).toHaveLength(1)
    expect(messages[0]).toContain("Only apps/web/components/image.tsx")
  })

  it("blocks a raw <img>", async () => {
    expect(
      await lintBase('export const P = () => <img src="/a.png" alt="" />\n')
    ).toEqual([
      "Use Image from '@krew/ui/components/image', or from '@/components/image' in apps/web.",
    ])
  })

  it("blocks Animated.Image and an animated Image component", async () => {
    const messages = await lintBase(
      [
        'import { Animated } from "react-native"',
        "declare const Image: unknown",
        "export const A = () => <Animated.Image />",
        "export const B = Animated.ImageBackground",
        "export const C = Animated.createAnimatedComponent(Image)",
      ].join("\n")
    )
    expect(messages).toEqual([
      "Use Image from '@krew/ui-native/components/image'.",
      "Use Image from '@krew/ui-native/components/image'.",
      "Use Image from '@krew/ui-native/components/image'.",
    ])
  })

  it.each([
    ["../ui", "src/components/image/image.tsx"],
    ["../ui-native", "src/components/image.tsx"],
    ["../../apps/web", "components/image.tsx"],
    ["../../apps/web", "components/avatar.tsx"],
  ])("lints the allow-listed %s/%s clean", async (dir, file) => {
    const eslint = new ESLint({ cwd: workspaceDir(dir) })
    const [result] = await eslint.lintFiles([file])
    expect(result.messages).toEqual([])
  })

  it("makes apps/web import Image and Avatar from its own components", async () => {
    const eslint = new ESLint({ cwd: workspaceDir("../../apps/web") })
    const [result] = await eslint.lintText(
      'import { Avatar } from "@krew/ui/components/avatar"\nimport { Image } from "@krew/ui/components/image"\nexport const x = [Avatar, Image]\n',
      { filePath: "app/page.tsx" }
    )
    const messages = result.messages.filter(
      (m) => m.ruleId === "no-restricted-imports"
    )
    expect(messages).toHaveLength(2)
    expect(
      messages.some((m) => m?.message.includes("'@/components/image'"))
    ).toBe(true)
    expect(
      messages.some((m) => m?.message.includes("'@/components/avatar'"))
    ).toBe(true)
  })

  it("keeps next/image out of apps/web/components/avatar.tsx", async () => {
    const eslint = new ESLint({ cwd: workspaceDir("../../apps/web") })
    const [result] = await eslint.lintText(
      'import NextImage from "next/image"\nexport const x = NextImage\n',
      { filePath: "components/avatar.tsx" }
    )
    expect(
      result.messages.some((m) => m.ruleId === "no-restricted-imports")
    ).toBe(true)
  })
})

describe("ESLint Config (No Hardcoded Strings)", () => {
  const createUiLinter = () =>
    new ESLint({
      overrideConfigFile: true,
      overrideConfig: [
        ...baseConfig,
        {
          files: ["**/*.tsx"],
          rules: {
            ...uiRestrictedSyntaxRule,
          },
        },
      ],
    })

  it("exports noHardcodedStringsSelectors and rule objects", () => {
    expect(noHardcodedStringsSelectors).toHaveLength(3)
    expect(noHardcodedStringsRule["no-restricted-syntax"]).toBeDefined()
    expect(uiRestrictedSyntaxRule["no-restricted-syntax"]).toBeDefined()
  })

  it("fails lint when raw text is placed inside a JSX element", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      "export const View = () => <div>Hardcoded string</div>;\n",
      { filePath: "view.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const err = result.messages.find((m) => m.ruleId === "no-restricted-syntax")
    expect(err).toBeDefined()
    expect(err?.message).toContain(
      "Hardcoded string in JSX text is not allowed in UI"
    )
  })

  it("fails lint when raw text is placed inside a JSX fragment", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      "export const View = () => <>Fragment string</>;\n",
      { filePath: "view.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const err = result.messages.find((m) => m.ruleId === "no-restricted-syntax")
    expect(err).toBeDefined()
    expect(err?.message).toContain(
      "Hardcoded string in JSX text is not allowed in UI"
    )
  })

  it("fails lint when string literal is in a JSX expression", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      'export const View = () => <div>{"Hardcoded expression"}</div>;\n',
      { filePath: "view.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const err = result.messages.find((m) => m.ruleId === "no-restricted-syntax")
    expect(err).toBeDefined()
    expect(err?.message).toContain(
      "Hardcoded string in JSX expression is not allowed in UI"
    )
  })

  it("fails lint when template literal is in a JSX expression", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      "export const View = ({ name }: { name: string }) => <div>{`Hello ${name}`}</div>;\n",
      { filePath: "view.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const err = result.messages.find((m) => m.ruleId === "no-restricted-syntax")
    expect(err).toBeDefined()
    expect(err?.message).toContain(
      "Hardcoded string in JSX expression is not allowed in UI"
    )
  })

  it("fails lint when string literal is passed to children prop", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      'export const View = () => <div children="Hardcoded prop" />;\n',
      { filePath: "view.tsx" }
    )

    expect(result.errorCount).toBeGreaterThan(0)
    const err = result.messages.find((m) => m.ruleId === "no-restricted-syntax")
    expect(err).toBeDefined()
    expect(err?.message).toContain(
      "Hardcoded string in children prop is not allowed in UI"
    )
  })

  it("passes lint when text is localized via t(...) or useT()", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      'export const View = ({ t }: { t: (k: string) => string }) => <div>{t("common.title")}</div>;\n',
      { filePath: "view.tsx" }
    )

    const syntaxErrors = result.messages.filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxErrors).toHaveLength(0)
  })

  it("passes lint when numeric or whitespace literals are used", async () => {
    const eslint = createUiLinter()
    const [result] = await eslint.lintText(
      'export const View = () => <div>{123}{" "}</div>;\n',
      { filePath: "view.tsx" }
    )

    const syntaxErrors = result.messages.filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
    expect(syntaxErrors).toHaveLength(0)
  })
})

describe("ESLint Config (no inline parsing)", () => {
  const lint = async (code: string, filePath: string) => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })
    const [result] = await eslint.lintText(code, { filePath })
    return (result?.messages ?? []).filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
  }

  const parsing =
    "declare const schema: { safeParse(v: unknown): unknown }\nexport const x = schema.safeParse({})\n"

  it("fails lint when a controller or feature service parses with a schema", async () => {
    expect(await lint(parsing, "src/controllers/sample.ts")).toHaveLength(1)
    expect(await lint(parsing, "server/services/sample.ts")).toHaveLength(1)
  })

  it("allows schema parsing elsewhere, in tests, and JSON.parse", async () => {
    expect(await lint(parsing, "src/lib/sample.ts")).toHaveLength(0)
    expect(await lint(parsing, "src/controllers/sample.test.ts")).toHaveLength(
      0
    )
    expect(
      await lint(
        "export const x = JSON.parse('{}')\n",
        "src/controllers/sample.ts"
      )
    ).toHaveLength(0)
  })

  it("keeps the base restricted-syntax selectors in controllers", async () => {
    expect(
      await lint(
        "export const x = window.alert('hi')\n",
        "src/controllers/sample.ts"
      )
    ).toHaveLength(1)
  })
})

describe("ESLint Config (no role-name branching)", () => {
  const lint = async (code: string, filePath: string) => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })
    const [result] = await eslint.lintText(code, { filePath })
    return (result?.messages ?? []).filter(
      (m) => m.ruleId === "no-restricted-syntax"
    )
  }

  const declareRole = "declare const role: string\n"

  it.each([
    ["===", 'export const x = role === "admin"\n'],
    ["!==", 'export const x = "super_admin" !== role\n'],
    ["switch", 'switch (role) {\n  case "manager":\n    break\n}\n'],
    ["includes", 'export const x = ["admin", "employee"].includes(role)\n'],
  ])("fails lint when code compares a role name with %s", async (_, code) => {
    for (const filePath of [
      "src/middleware/sample.ts",
      "src/controllers/sample.ts",
      "server/services/sample.ts",
      "client/sample.ts",
      "apps/web/lib/sample.ts",
      "apps/web/features/departments/sample.tsx",
      "apps/mobile/lib/sample.ts",
      "apps/mobile/features/sample.tsx",
    ]) {
      expect(await lint(declareRole + code, filePath)).not.toHaveLength(0)
    }
  })

  it("keeps the inline-parsing ban in controllers alongside it", async () => {
    const code =
      declareRole +
      'declare const schema: { parse(v: unknown): unknown }\nexport const x = role === "admin"\nexport const y = schema.parse({})\n'

    expect(await lint(code, "src/controllers/sample.ts")).toHaveLength(2)
  })

  it("allows role names in tests and seeds, and other strings anywhere", async () => {
    const code = declareRole + 'export const x = role === "admin"\n'

    expect(await lint(code, "src/controllers/sample.test.ts")).toHaveLength(0)
    expect(await lint(code, "client/sample.test.ts")).toHaveLength(0)
    expect(await lint(code, "apps/web/lib/sample.test.ts")).toHaveLength(0)
    expect(await lint(code, "apps/mobile/lib/sample.test.ts")).toHaveLength(0)
    expect(await lint(code, "src/seed/super-admin.ts")).toHaveLength(0)
    expect(
      await lint(
        declareRole + 'export const x = role === "owner"\n',
        "src/middleware/sample.ts"
      )
    ).toHaveLength(0)
  })
})

describe("ESLint Config (access-control client restricted imports)", () => {
  const lint = async (code: string, filePath: string) => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: baseConfig,
    })
    const [result] = await eslint.lintText(code, { filePath })
    return (result?.messages ?? []).filter(
      (m) => m.ruleId === "no-restricted-imports"
    )
  }

  it.each([
    ["react-dom", 'import "react-dom"\n'],
    ["react-native", 'import "react-native"\n'],
    ["@krew/ui", 'import "@krew/ui"\n'],
    ["@krew/ui component", 'import "@krew/ui/components/button"\n'],
    ["@krew/ui-native", 'import "@krew/ui-native"\n'],
    [
      "@krew/ui-native component",
      'import "@krew/ui-native/components/button"\n',
    ],
  ])("fails lint when access-control client imports %s", async (_, code) => {
    for (const filePath of [
      "packages/features/access-control/client/access-control-client.ts",
      "client/access-control-client.ts",
    ]) {
      expect(await lint(code, filePath)).not.toHaveLength(0)
    }
  })

  it("allows react-dom in tests and allows pure React in client", async () => {
    const testCode = 'import "react-dom/server"\n'
    expect(
      await lint(testCode, "client/access-control-client.test.tsx")
    ).toHaveLength(0)

    const reactCode = 'import * as React from "react"\n'
    expect(
      await lint(reactCode, "client/access-control-client.ts")
    ).toHaveLength(0)
  })
})
