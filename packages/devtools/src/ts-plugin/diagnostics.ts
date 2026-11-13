import type ts from "typescript"

import type { LocalesRegistry } from "./types"

export const DIAGNOSTIC_CODE_UNKNOWN_KEY = 90001
export const DIAGNOSTIC_CODE_MISSING_PARAM = 90002

export function getTranslationDiagnostics(
  tsModule: typeof ts,
  registry: LocalesRegistry,
  sourceFile: ts.SourceFile
): ts.Diagnostic[] {
  const diagnostics: ts.Diagnostic[] = []

  function isTranslateCall(expr: ts.Expression): boolean {
    if (tsModule.isIdentifier(expr) && expr.text === "t") return true
    if (tsModule.isPropertyAccessExpression(expr) && expr.name.text === "t")
      return true
    return false
  }

  function visit(node: ts.Node) {
    if (tsModule.isCallExpression(node) && isTranslateCall(node.expression)) {
      const firstArg = node.arguments[0]

      if (
        firstArg &&
        (tsModule.isStringLiteral(firstArg) ||
          tsModule.isNoSubstitutionTemplateLiteral(firstArg))
      ) {
        const key = firstArg.text.trim()
        const entry = registry.getEntry(key)

        if (!entry) {
          const suggestions = registry.findSimilarKeys(key)
          const suggestionNote =
            suggestions.length > 0
              ? ` Did you mean "${suggestions.join('", "')}"?`
              : ""

          diagnostics.push({
            file: sourceFile,
            start: firstArg.getStart(sourceFile),
            length: firstArg.getWidth(sourceFile),
            messageText: `[krew-locals] Translation key "${key}" does not exist in default locale ("en").${suggestionNote}`,
            category: tsModule.DiagnosticCategory.Error,
            code: DIAGNOSTIC_CODE_UNKNOWN_KEY,
            source: "krew-locals",
          })
        } else if (entry.params.length > 0) {
          const secondArg = node.arguments[1]

          if (!secondArg) {
            diagnostics.push({
              file: sourceFile,
              start: node.getStart(sourceFile),
              length: node.getWidth(sourceFile),
              messageText: `[krew-locals] Translation key "${key}" requires interpolation parameters: ${entry.params.join(", ")}.`,
              category: tsModule.DiagnosticCategory.Error,
              code: DIAGNOSTIC_CODE_MISSING_PARAM,
              source: "krew-locals",
            })
          } else if (tsModule.isObjectLiteralExpression(secondArg)) {
            const providedKeys = new Set<string>()
            for (const prop of secondArg.properties) {
              if (
                tsModule.isPropertyAssignment(prop) ||
                tsModule.isShorthandPropertyAssignment(prop)
              ) {
                providedKeys.add(prop.name.getText(sourceFile))
              }
            }

            const missing = entry.params.filter((p) => !providedKeys.has(p))
            if (missing.length > 0) {
              diagnostics.push({
                file: sourceFile,
                start: secondArg.getStart(sourceFile),
                length: secondArg.getWidth(sourceFile),
                messageText: `[krew-locals] Missing required interpolation parameter(s) for "${key}": ${missing.join(", ")}.`,
                category: tsModule.DiagnosticCategory.Error,
                code: DIAGNOSTIC_CODE_MISSING_PARAM,
                source: "krew-locals",
              })
            }
          }
        }
      }
    }

    tsModule.forEachChild(node, visit)
  }

  visit(sourceFile)
  return diagnostics
}
