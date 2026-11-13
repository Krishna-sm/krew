import { readdir, readFile } from "node:fs/promises"
import { join, relative } from "node:path"

import ts from "typescript"

export const ROLES = new Set(["super_admin", "admin", "manager", "employee"])
export const ACTION_PREFIX = "common.actions."
const SELECTION_ATTRS = new Set([
  "aria-current",
  "aria-selected",
  "aria-pressed",
  "aria-checked",
])

export interface RuleViolation {
  filePath: string
  line: number
  character: number
  rule: string
  message: string
}

export interface LintOptions {
  allowedEnvVars?: Set<string>
}

export function lintSource(
  filePath: string,
  content: string,
  options: LintOptions = {}
): RuleViolation[] {
  const sf = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
  const violations: RuleViolation[] = []

  const isTest = /\.(test|spec)\.(ts|tsx)$|\.test-d\.ts$/.test(filePath)
  const isSeed = /(^|\/)seed(\/|$)|seeds(\/|$)/.test(filePath)
  const isStory =
    /\.stories\.(ts|tsx)$/.test(filePath) ||
    filePath.includes("/storybook/") ||
    filePath.includes("/mocks/")
  const isControllerOrService =
    (filePath.includes("controllers/") || filePath.includes("server/")) &&
    !filePath.includes("server/providers/")
  const isUI =
    (filePath.startsWith("apps/web/") || filePath.startsWith("apps/mobile/")) &&
    !isTest &&
    !isStory

  function report(node: ts.Node, rule: string, message: string) {
    const { line, character } = sf.getLineAndCharacterOfPosition(
      node.getStart(sf)
    )
    violations.push({
      filePath,
      line: line + 1,
      character: character + 1,
      rule,
      message,
    })
  }

  function getTagName(
    node: ts.JsxOpeningElement | ts.JsxSelfClosingElement
  ): string {
    return node.tagName.getText(sf)
  }

  function getIdentifiers(node: ts.Node, set = new Set<string>()): Set<string> {
    if (ts.isIdentifier(node)) {
      set.add(node.text)
    }
    ts.forEachChild(node, (child) => getIdentifiers(child, set))
    return set
  }

  function getBusyIdentifiers(
    opening: ts.JsxOpeningElement | ts.JsxSelfClosingElement
  ): Set<string> {
    const busy = new Set<string>()
    for (const attr of opening.attributes.properties) {
      if (
        ts.isJsxAttribute(attr) &&
        (attr.name.text === "loading" || attr.name.text === "disabled")
      ) {
        if (
          attr.initializer &&
          ts.isJsxExpression(attr.initializer) &&
          attr.initializer.expression
        ) {
          getIdentifiers(attr.initializer.expression, busy)
        }
      }
    }
    return busy
  }

  function isSelectionControl(
    opening: ts.JsxOpeningElement | ts.JsxSelfClosingElement
  ): boolean {
    for (const attr of opening.attributes.properties) {
      if (!ts.isJsxAttribute(attr)) continue
      const name = attr.name.text
      if (SELECTION_ATTRS.has(name)) return true
      if (name === "accessibilityRole" || name === "role") {
        if (
          attr.initializer &&
          ts.isStringLiteral(attr.initializer) &&
          attr.initializer.text !== "button"
        ) {
          return true
        }
      }
    }
    return false
  }

  function isTranslateCall(node: ts.CallExpression): boolean {
    const expr = node.expression
    return (
      (ts.isIdentifier(expr) && expr.text === "t") ||
      (ts.isPropertyAccessExpression(expr) && expr.name.text === "t")
    )
  }

  function checkButtonExpression(node: ts.Node, busy: Set<string>) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (node.text.trim()) {
        report(
          node,
          "krew/button-label",
          "Button text must be t('common.actions.<verb>'), never a hardcoded string. See docs/glossary.md."
        )
      }
      return
    }
    if (ts.isTemplateExpression(node)) {
      report(
        node,
        "krew/button-label",
        "Button text must be t('common.actions.<verb>'), never a hardcoded string. See docs/glossary.md."
      )
      return
    }
    if (ts.isIdentifier(node)) {
      report(
        node,
        "krew/button-label",
        "A button label is t('common.actions.<verb>'), not a variable. Inline the t() call so lint can check it against docs/glossary.md."
      )
      return
    }
    if (ts.isConditionalExpression(node)) {
      const condIds = getIdentifiers(node.condition)
      for (const id of condIds) {
        if (busy.has(id)) {
          report(
            node,
            "krew/button-label",
            `A button keeps its label while it works. Drop the '${id}' branch and let the disabled/loading prop show progress.`
          )
          return
        }
      }
      checkButtonExpression(node.whenTrue, busy)
      checkButtonExpression(node.whenFalse, busy)
      return
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      checkButtonExpression(node.right, busy)
      return
    }
    if (ts.isCallExpression(node)) {
      if (!isTranslateCall(node)) return
      const firstArg = node.arguments[0]
      if (!firstArg || !ts.isStringLiteral(firstArg)) {
        report(
          node,
          "krew/button-label",
          "Pass t() a literal 'common.actions.<verb>' key in a button label so lint can check it against docs/glossary.md."
        )
      } else if (!firstArg.text.startsWith(ACTION_PREFIX)) {
        report(
          node,
          "krew/button-label",
          `Button text must come from common.actions (docs/glossary.md), not '${firstArg.text}'. Use a general verb such as Create, Save or Cancel, with no entity name.`
        )
      }
    }
  }

  function checkLabelChildren(
    children: ts.NodeArray<ts.JsxChild>,
    busy: Set<string>
  ) {
    for (const child of children) {
      if (ts.isJsxText(child)) {
        if (child.text.trim()) {
          report(
            child,
            "krew/button-label",
            "Button text must be t('common.actions.<verb>'), never a hardcoded string. See docs/glossary.md."
          )
        }
      } else if (ts.isJsxExpression(child) && child.expression) {
        checkButtonExpression(child.expression, busy)
      } else if (ts.isJsxElement(child)) {
        const tag = getTagName(child.openingElement)
        if (tag === "Typography" || tag === "Button.Label") {
          checkLabelChildren(child.children, busy)
        }
      }
    }
  }

  function checkAlertActions(node: ts.JsxAttribute) {
    if (
      !node.initializer ||
      !ts.isJsxExpression(node.initializer) ||
      !node.initializer.expression
    )
      return
    const expr = node.initializer.expression
    if (!ts.isArrayLiteralExpression(expr)) return
    for (const elem of expr.elements) {
      if (!ts.isObjectLiteralExpression(elem)) continue
      const busy = new Set<string>()
      let childrenProp: ts.PropertyAssignment | undefined
      for (const prop of elem.properties) {
        if (!ts.isPropertyAssignment(prop)) continue
        const name = prop.name.getText(sf)
        if (name === "loading" || name === "disabled") {
          getIdentifiers(prop.initializer, busy)
        } else if (name === "children") {
          childrenProp = prop
        }
      }
      if (childrenProp) {
        checkButtonExpression(childrenProp.initializer, busy)
      }
    }
  }

  function visit(node: ts.Node) {
    if (!isTest && !isSeed) {
      if (ts.isBinaryExpression(node)) {
        const op = node.operatorToken.kind
        if (
          op === ts.SyntaxKind.EqualsEqualsToken ||
          op === ts.SyntaxKind.EqualsEqualsEqualsToken ||
          op === ts.SyntaxKind.ExclamationEqualsToken ||
          op === ts.SyntaxKind.ExclamationEqualsEqualsToken
        ) {
          if (
            (ts.isStringLiteral(node.left) && ROLES.has(node.left.text)) ||
            (ts.isStringLiteral(node.right) && ROLES.has(node.right.text))
          ) {
            report(
              node,
              "no-role-name",
              "Never branch on a role name. Guard a route with withPolicy(resource, action) and check access with can() from @krew/feature-access-control/server (docs/access-control.md)."
            )
          }
        }
      } else if (ts.isCaseClause(node)) {
        if (
          node.expression &&
          ts.isStringLiteral(node.expression) &&
          ROLES.has(node.expression.text)
        ) {
          report(
            node,
            "no-role-name",
            "Never branch on a role name. Guard a route with withPolicy(resource, action) and check access with can() from @krew/feature-access-control/server (docs/access-control.md)."
          )
        }
      } else if (ts.isCallExpression(node)) {
        if (
          ts.isPropertyAccessExpression(node.expression) &&
          node.expression.name.text === "includes" &&
          ts.isArrayLiteralExpression(node.expression.expression)
        ) {
          const hasRole = node.expression.expression.elements.some(
            (el) => ts.isStringLiteral(el) && ROLES.has(el.text)
          )
          if (hasRole) {
            report(
              node,
              "no-role-name",
              "Never branch on a role name. Guard a route with withPolicy(resource, action) and check access with can() from @krew/feature-access-control/server (docs/access-control.md)."
            )
          }
        }
      }
    }

    if (
      !isTest &&
      isControllerOrService &&
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression)
    ) {
      const propName = node.expression.name.text
      if (
        (propName === "parse" ||
          propName === "safeParse" ||
          propName === "parseAsync" ||
          propName === "safeParseAsync") &&
        (!ts.isIdentifier(node.expression.expression) ||
          node.expression.expression.text !== "JSON")
      ) {
        report(
          node,
          "no-inline-parsing",
          "Validate input at the route with validate(target, schema) from apps/api/src/middleware/validate.ts and read c.req.valid(target). Controllers and feature services take parsed contract types and never parse."
        )
      }
    }

    if (isUI) {
      if (ts.isJsxElement(node)) {
        const tag = getTagName(node.openingElement)
        if (tag === "Button" || tag === "Button.Label") {
          if (!isSelectionControl(node.openingElement)) {
            const busy = getBusyIdentifiers(node.openingElement)
            checkLabelChildren(node.children, busy)
          }
        }

        for (const child of node.children) {
          if (ts.isJsxText(child) && child.text.trim()) {
            report(
              child,
              "no-hardcoded-strings",
              "Hardcoded string in JSX text is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t())."
            )
          } else if (ts.isJsxExpression(child) && child.expression) {
            if (
              ts.isStringLiteral(child.expression) &&
              child.expression.text.trim()
            ) {
              report(
                child,
                "no-hardcoded-strings",
                "Hardcoded string in JSX expression is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t())."
              )
            } else if (
              ts.isTemplateExpression(child.expression) ||
              ts.isNoSubstitutionTemplateLiteral(child.expression)
            ) {
              report(
                child,
                "no-hardcoded-strings",
                "Hardcoded string in JSX expression is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t())."
              )
            }
          }
        }
      } else if (ts.isJsxAttribute(node) && node.name.text === "children") {
        if (node.initializer) {
          if (
            ts.isStringLiteral(node.initializer) &&
            node.initializer.text.trim()
          ) {
            report(
              node,
              "no-hardcoded-strings",
              "Hardcoded string in children prop is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t())."
            )
          } else if (
            ts.isJsxExpression(node.initializer) &&
            node.initializer.expression
          ) {
            const expr = node.initializer.expression
            if (
              (ts.isStringLiteral(expr) && expr.text.trim()) ||
              ts.isTemplateExpression(expr) ||
              ts.isNoSubstitutionTemplateLiteral(expr)
            ) {
              report(
                node,
                "no-hardcoded-strings",
                "Hardcoded string in children prop is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t())."
              )
            }
          }
        }
      }

      const opening = ts.isJsxElement(node)
        ? node.openingElement
        : ts.isJsxSelfClosingElement(node)
          ? node
          : undefined
      if (opening && getTagName(opening) === "Alert") {
        for (const attr of opening.attributes.properties) {
          if (ts.isJsxAttribute(attr) && attr.name.text === "actions") {
            checkAlertActions(attr)
          }
        }
      }
    }

    if (ts.isImportDeclaration(node)) {
      const moduleSpecifier = node.moduleSpecifier
      if (ts.isStringLiteral(moduleSpecifier)) {
        const mod = moduleSpecifier.text
        if (mod === "date-fns" || mod.startsWith("date-fns/")) {
          const isInfraDate =
            filePath.includes("packages/infra/src/date/") ||
            filePath.startsWith("src/date/")
          if (!isInfraDate) {
            report(
              node,
              "krew/no-direct-date-fns",
              "Do not import directly from 'date-fns'. Use canonical date and time primitives from '@krew/infra/date'."
            )
          }
        }
      }
    }

    if (ts.isPropertyAccessExpression(node)) {
      const prop = node.name.text
      if (
        prop === "toLocaleDateString" ||
        prop === "toLocaleTimeString" ||
        prop === "toLocaleString"
      ) {
        report(
          node,
          "krew/no-raw-date-methods",
          `Do not use Date.prototype.${prop}(). Use formatDisplayDate/formatDisplayTime/formatDisplayDateTime from '@krew/infra/date'.`
        )
      }
    }

    if (ts.isImportSpecifier(node)) {
      if (
        node.name.text === "forwardRef" ||
        node.propertyName?.text === "forwardRef"
      ) {
        report(
          node,
          "no-forward-ref",
          "React.forwardRef is deprecated in React 19. Accept ref directly as a component prop."
        )
      }
    } else if (
      ts.isCallExpression(node) &&
      ((ts.isIdentifier(node.expression) &&
        node.expression.text === "forwardRef") ||
        (ts.isPropertyAccessExpression(node.expression) &&
          node.expression.name.text === "forwardRef" &&
          ts.isIdentifier(node.expression.expression) &&
          node.expression.expression.text === "React"))
    ) {
      report(
        node,
        "no-forward-ref",
        "React.forwardRef is deprecated in React 19. Accept ref directly as a component prop."
      )
    } else if (ts.isTypeReferenceNode(node)) {
      const typeName = node.typeName.getText(sf)
      if (
        typeName === "React.ForwardRefExoticComponent" ||
        typeName === "ForwardRefExoticComponent"
      ) {
        report(
          node,
          "no-forward-ref",
          "React.forwardRef is deprecated in React 19. Accept ref directly as a component prop."
        )
      }
    }

    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "Animated" &&
      (node.name.text === "Image" || node.name.text === "ImageBackground")
    ) {
      report(
        node,
        "no-animated-image",
        "Use Image from '@krew/ui-native/components/image'."
      )
    } else if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "createAnimatedComponent" &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "Animated"
    ) {
      const arg = node.arguments[0]
      if (
        arg &&
        ts.isIdentifier(arg) &&
        (arg.text === "Image" || arg.text === "ImageBackground")
      ) {
        report(
          node,
          "no-animated-image",
          "Use Image from '@krew/ui-native/components/image'."
        )
      }
    }

    if (
      options.allowedEnvVars &&
      ts.isPropertyAccessExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "process" &&
      node.expression.name.text === "env"
    ) {
      const envName = node.name.text
      if (!options.allowedEnvVars.has(envName)) {
        report(
          node,
          "turbo/no-undeclared-env-vars",
          `Environment variable '${envName}' is not declared in turbo.json.`
        )
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sf)
  return violations
}

const IGNORES = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "coverage",
  "storybook-static",
  ".vercel",
])

async function getFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    if (IGNORES.has(entry.name)) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await getFiles(full)))
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full)
    }
  }
  return files
}

export async function runRuleCheck(root = process.cwd()): Promise<{
  filesCount: number
  violations: RuleViolation[]
}> {
  const turboJsonPath = join(root, "turbo.json")
  const turboData = JSON.parse(await readFile(turboJsonPath, "utf8"))
  const allowedEnvVars = new Set<string>([
    ...(turboData.globalEnv ?? []),
    ...(turboData.globalPassThroughEnv ?? []),
    "PATH",
    "CI",
  ])

  const files = await getFiles(root)
  const violations: RuleViolation[] = []

  for (const file of files) {
    const rel = relative(root, file)
    const content = await readFile(file, "utf8")
    violations.push(...lintSource(rel, content, { allowedEnvVars }))
  }

  return { filesCount: files.length, violations }
}

if (import.meta.main) {
  const { filesCount, violations } = await runRuleCheck()
  if (violations.length > 0) {
    console.error(
      `\n❌ Rule check failed with ${violations.length} violation(s):\n`
    )
    for (const v of violations) {
      console.error(
        `  ${v.filePath}:${v.line}:${v.character} [${v.rule}] ${v.message}`
      )
    }
    process.exit(1)
  } else {
    console.log(
      `✔ Rule check passed: ${filesCount} files verified with 0 AST violations.`
    )
  }
}
