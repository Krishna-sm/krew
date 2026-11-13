import type ts from "typescript"

import type { LocalesRegistry, TranslationEntry } from "./types"

export function findNodeAtPosition(
  tsModule: typeof ts,
  sourceFile: ts.SourceFile,
  position: number
): ts.Node | undefined {
  function find(node: ts.Node): ts.Node | undefined {
    if (position >= node.getStart(sourceFile) && position < node.getEnd()) {
      return tsModule.forEachChild(node, find) || node
    }
    return undefined
  }
  return find(sourceFile)
}

function isTranslateCall(tsModule: typeof ts, node: ts.Node): boolean {
  if (tsModule.isIdentifier(node) && node.text === "t") return true
  if (tsModule.isPropertyAccessExpression(node) && node.name.text === "t")
    return true
  return false
}

export function formatQuickInfo(
  tsModule: typeof ts,
  entry: TranslationEntry,
  targetNode: ts.Node,
  sourceFile: ts.SourceFile
): ts.QuickInfo {
  const docLines: string[] = [
    `**Namespace:** \`${entry.namespace}\`  \n**Key:** \`${entry.subKey}\``,
  ]

  if (entry.alternateValues.hi) {
    docLines.push(`**Hindi (\`hi\`):** "${entry.alternateValues.hi}"`)
  }

  if (entry.params.length > 0) {
    docLines.push(
      `**Required Parameters:** ${entry.params.map((p) => `\`{${p}}\``).join(", ")}`
    )
  } else {
    docLines.push("**Parameters:** None")
  }

  return {
    kind: tsModule.ScriptElementKind.string,
    kindModifiers: "",
    textSpan: {
      start: targetNode.getStart(sourceFile),
      length: targetNode.getWidth(sourceFile),
    },
    displayParts: [
      { text: "(translation: en) ", kind: "text" },
      { text: `"${entry.value}"`, kind: "stringLiteral" },
    ],
    documentation: [
      {
        text: docLines.join("\n\n"),
        kind: "markdown",
      },
    ],
  }
}

export function getTranslationQuickInfo(
  tsModule: typeof ts,
  registry: LocalesRegistry,
  sourceFile: ts.SourceFile,
  position: number
): ts.QuickInfo | undefined {
  const node = findNodeAtPosition(tsModule, sourceFile, position)
  if (!node) return undefined

  // 1. Direct hover on a string literal: e.g. "auth.signInTitle"
  if (
    tsModule.isStringLiteral(node) ||
    tsModule.isNoSubstitutionTemplateLiteral(node)
  ) {
    const key = node.text.trim()
    const entry = registry.getEntry(key)
    if (entry) {
      return formatQuickInfo(tsModule, entry, node, sourceFile)
    }

    // If string literal is the first argument to t(...) but invalid, show missing notice
    const parent = node.parent
    if (
      parent &&
      tsModule.isCallExpression(parent) &&
      parent.arguments[0] === node &&
      isTranslateCall(tsModule, parent.expression)
    ) {
      const suggestions = registry.findSimilarKeys(key)
      const suggestionText =
        suggestions.length > 0
          ? `\n\n*Did you mean*: \`${suggestions.join("` or `")}\`?`
          : ""

      return {
        kind: tsModule.ScriptElementKind.warning,
        kindModifiers: "",
        textSpan: {
          start: node.getStart(sourceFile),
          length: node.getWidth(sourceFile),
        },
        displayParts: [
          { text: `(unresolved translation key) `, kind: "text" },
          { text: `"${key}"`, kind: "stringLiteral" },
        ],
        documentation: [
          {
            text: `⚠️ **Key not found** in default locale ("en").${suggestionText}`,
            kind: "markdown",
          },
        ],
      }
    }
  }

  // 2. Hover on the `t` identifier in a `t("auth.signInTitle")` call
  if (tsModule.isIdentifier(node) && node.text === "t") {
    const parent = node.parent
    let callExpr: ts.CallExpression | undefined

    if (tsModule.isCallExpression(parent) && parent.expression === node) {
      callExpr = parent
    } else if (
      tsModule.isPropertyAccessExpression(parent) &&
      parent.name === node &&
      parent.parent &&
      tsModule.isCallExpression(parent.parent) &&
      parent.parent.expression === parent
    ) {
      callExpr = parent.parent
    }

    if (callExpr && callExpr.arguments.length > 0) {
      const firstArg = callExpr.arguments[0]
      if (
        firstArg &&
        (tsModule.isStringLiteral(firstArg) ||
          tsModule.isNoSubstitutionTemplateLiteral(firstArg))
      ) {
        const key = firstArg.text.trim()
        const entry = registry.getEntry(key)
        if (entry) {
          return formatQuickInfo(tsModule, entry, node, sourceFile)
        }
      }
    }
  }

  return undefined
}
