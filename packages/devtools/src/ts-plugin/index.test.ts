import path from "node:path"

import ts from "typescript"
import { describe, expect, it } from "vitest"

import {
  DIAGNOSTIC_CODE_MISSING_PARAM,
  DIAGNOSTIC_CODE_UNKNOWN_KEY,
  getTranslationDiagnostics,
} from "./diagnostics"
import { init } from "./index"
import {
  createLocalesRegistry,
  extractPlaceholders,
  findLocalesDirectory,
} from "./locales-loader"
import { getTranslationQuickInfo } from "./quick-info"

describe("TypeScript Language Service Plugin (@krew/devtools/ts-plugin)", () => {
  const localesDir = findLocalesDirectory()!
  const registry = createLocalesRegistry(localesDir)

  function createSourceFile(content: string, fileName = "sample.tsx") {
    return ts.createSourceFile(
      fileName,
      content,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    )
  }

  describe("Locales Loader & Registry", () => {
    it("finds the repository locales directory", () => {
      expect(localesDir).toBeTruthy()
      expect(localesDir).toContain(
        path.join("packages", "locals", "src", "shared", "locales")
      )
    })

    it("loads master translations from default locale (en)", () => {
      expect(registry.entries.size).toBeGreaterThan(100)
      const authTitle = registry.getEntry("auth.signInTitle")
      expect(authTitle).toBeDefined()
      expect(authTitle?.value).toBe("Sign in to Krew")
      expect(authTitle?.namespace).toBe("auth")
      expect(authTitle?.subKey).toBe("signInTitle")
    })

    it("loads alternate locale translations (hi)", () => {
      const authTitle = registry.getEntry("auth.signInTitle")
      expect(authTitle?.alternateValues.hi).toBe("क्रू में साइन इन करें")
    })

    it("extracts interpolation parameters accurately", () => {
      expect(
        extractPlaceholders("Hello {{name}}, you have {count} alerts")
      ).toEqual(["name", "count"])
      expect(extractPlaceholders("Static text without params")).toEqual([])

      const deptOption = registry.getEntry("department.actions.moreOptions")
      expect(deptOption?.params).toContain("name")
    })

    it("finds similar keys for misspelled translation keys", () => {
      const suggestions = registry.findSimilarKeys("auth.signInTitl")
      expect(suggestions).toContain("auth.signInTitle")
    })
  })

  describe("QuickInfo (Hover Translation Preview)", () => {
    it("returns formatted quick info on translation key string literal", () => {
      const code = `const msg = t("auth.signInTitle");`
      const sf = createSourceFile(code)
      // Position inside "auth.signInTitle"
      const pos = code.indexOf("auth.signInTitle") + 3

      const info = getTranslationQuickInfo(ts, registry, sf, pos)
      expect(info).toBeDefined()
      expect(info?.displayParts?.map((p) => p.text).join("")).toContain(
        `"Sign in to Krew"`
      )
      expect(info?.documentation?.map((d) => d.text).join("")).toContain(
        `**Hindi (\`hi\`):** "क्रू में साइन इन करें"`
      )
      expect(info?.documentation?.map((d) => d.text).join("")).toContain(
        `**Namespace:** \`auth\``
      )
    })

    it("returns translation preview when hovering over the identifier 't'", () => {
      const code = `const msg = t("auth.signInTitle");`
      const sf = createSourceFile(code)
      // Position on 't'
      const pos = code.indexOf("t(")

      const info = getTranslationQuickInfo(ts, registry, sf, pos)
      expect(info).toBeDefined()
      expect(info?.displayParts?.map((p) => p.text).join("")).toContain(
        `"Sign in to Krew"`
      )
    })

    it("shows parameter info for parameterized translation keys", () => {
      const code = `const opt = t("department.actions.moreOptions", { name: "HR" });`
      const sf = createSourceFile(code)
      const pos = code.indexOf("department.actions.moreOptions") + 2

      const info = getTranslationQuickInfo(ts, registry, sf, pos)
      expect(info).toBeDefined()
      expect(info?.documentation?.map((d) => d.text).join("")).toContain(
        `**Required Parameters:** \`{name}\``
      )
    })

    it("shows unresolved warning and suggestions for unknown keys inside t(...)", () => {
      const code = `const bad = t("auth.signInTitl");`
      const sf = createSourceFile(code)
      const pos = code.indexOf("auth.signInTitl") + 2

      const info = getTranslationQuickInfo(ts, registry, sf, pos)
      expect(info).toBeDefined()
      expect(info?.displayParts?.map((p) => p.text).join("")).toContain(
        `(unresolved translation key)`
      )
      expect(info?.documentation?.map((d) => d.text).join("")).toContain(
        `*Did you mean*:`
      )
    })

    it("returns undefined for non-translation nodes", () => {
      const code = `const regular = 123 + 456;`
      const sf = createSourceFile(code)
      const info = getTranslationQuickInfo(ts, registry, sf, 10)
      expect(info).toBeUndefined()
    })
  })

  describe("Semantic Diagnostics (Wrong keys & Missing params)", () => {
    it("reports 0 diagnostics for valid translation calls", () => {
      const code = `
        const a = t("auth.signInTitle");
        const b = t("department.actions.moreOptions", { name: "Design" });
      `
      const sf = createSourceFile(code)
      const diagnostics = getTranslationDiagnostics(ts, registry, sf)
      expect(diagnostics).toEqual([])
    })

    it("flags error for unknown translation key with suggestion", () => {
      const code = `const err = t("auth.notAValidKey123");`
      const sf = createSourceFile(code)
      const diagnostics = getTranslationDiagnostics(ts, registry, sf)

      expect(diagnostics.length).toBe(1)
      expect(diagnostics[0]?.code).toBe(DIAGNOSTIC_CODE_UNKNOWN_KEY)
      expect(diagnostics[0]?.category).toBe(ts.DiagnosticCategory.Error)
      expect(diagnostics[0]?.messageText).toContain(
        `Translation key "auth.notAValidKey123" does not exist in default locale ("en")`
      )
    })

    it("flags error when parameterized key is called without parameters", () => {
      const code = `const missing = t("department.actions.moreOptions");`
      const sf = createSourceFile(code)
      const diagnostics = getTranslationDiagnostics(ts, registry, sf)

      expect(diagnostics.length).toBe(1)
      expect(diagnostics[0]?.code).toBe(DIAGNOSTIC_CODE_MISSING_PARAM)
      expect(diagnostics[0]?.messageText).toContain(
        `requires interpolation parameters: name`
      )
    })

    it("flags error when required parameter is missing from parameters object", () => {
      const code = `const incomplete = t("department.actions.moreOptions", { count: 5 });`
      const sf = createSourceFile(code)
      const diagnostics = getTranslationDiagnostics(ts, registry, sf)

      expect(diagnostics.length).toBe(1)
      expect(diagnostics[0]?.code).toBe(DIAGNOSTIC_CODE_MISSING_PARAM)
      expect(diagnostics[0]?.messageText).toContain(
        `Missing required interpolation parameter(s) for "department.actions.moreOptions": name`
      )
    })
  })

  describe("Plugin Factory Initialization", () => {
    it("initializes plugin and wraps language service", () => {
      const factory = init({ typescript: ts })
      expect(typeof factory.create).toBe("function")

      const mockLanguageService = {
        getQuickInfoAtPosition: () => undefined,
        getSemanticDiagnostics: () => [],
        getProgram: () => undefined,
      } as unknown as ts.LanguageService

      const mockProject = {
        getCurrentDirectory: () => process.cwd(),
      } as unknown as ts.server.Project

      const proxy = factory.create({
        languageService: mockLanguageService,
        project: mockProject,
      } as unknown as ts.server.PluginCreateInfo)

      expect(typeof proxy.getQuickInfoAtPosition).toBe("function")
      expect(typeof proxy.getSemanticDiagnostics).toBe("function")
    })
  })
})

describe("tsserver plugin resolution", () => {
  it("resolves the plugin name from tsconfig the way tsserver does", () => {
    // tsserver loads plugins with Node10 resolution, which ignores package.json "exports"
    const { resolveJSModule } = ts as unknown as {
      resolveJSModule: (name: string, dir: string, host: ts.System) => string
    }
    const resolved = resolveJSModule(
      "@krew/devtools/ts-plugin",
      path.resolve(__dirname, "../../../.."),
      ts.sys
    )
    expect(resolved).toBe(path.resolve(__dirname, "../../dist/ts-plugin.cjs"))
  })
})
