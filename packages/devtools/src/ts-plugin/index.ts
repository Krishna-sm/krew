import type ts from "typescript"

import { getTranslationDiagnostics } from "./diagnostics"
import { createLocalesRegistry, findLocalesDirectory } from "./locales-loader"
import { getTranslationQuickInfo } from "./quick-info"

export function init(modules: { typescript: typeof ts }) {
  const tsModule = modules.typescript

  function create(info: ts.server.PluginCreateInfo): ts.LanguageService {
    const projectDir = info.project.getCurrentDirectory()
    const localesDir =
      findLocalesDirectory(projectDir) || findLocalesDirectory()

    if (!localesDir) {
      return info.languageService
    }

    const registry = createLocalesRegistry(localesDir)

    const proxy: ts.LanguageService = Object.create(null)
    for (const k of Object.keys(info.languageService) as Array<
      keyof ts.LanguageService
    >) {
      const original = info.languageService[k]!
      // Delegate all methods by default
      // @ts-ignore
      proxy[k] = (...args: unknown[]) =>
        (original as (...a: unknown[]) => unknown).apply(
          info.languageService,
          args
        )
    }

    // 1. Quick Info (Hover translation preview)
    proxy.getQuickInfoAtPosition = (fileName: string, position: number) => {
      const program = info.languageService.getProgram()
      const sourceFile = program?.getSourceFile(fileName)
      if (sourceFile) {
        const customQuickInfo = getTranslationQuickInfo(
          tsModule,
          registry,
          sourceFile,
          position
        )
        if (customQuickInfo) {
          return customQuickInfo
        }
      }
      return info.languageService.getQuickInfoAtPosition(fileName, position)
    }

    // 2. Semantic Diagnostics (Wrong keys & missing required parameters)
    proxy.getSemanticDiagnostics = (fileName: string) => {
      const prior = info.languageService.getSemanticDiagnostics(fileName)
      const program = info.languageService.getProgram()
      const sourceFile = program?.getSourceFile(fileName)
      if (sourceFile) {
        const customDiagnostics = getTranslationDiagnostics(
          tsModule,
          registry,
          sourceFile
        )
        return [...prior, ...customDiagnostics]
      }
      return prior
    }

    return proxy
  }

  return { create }
}

export default init
