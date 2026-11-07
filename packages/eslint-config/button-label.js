const ACTION_PREFIX = "common.actions."

const messages = {
  hardcoded:
    "Button text must be t('common.actions.<verb>'), never a hardcoded string. See docs/glossary.md.",
  notAction:
    "Button text must come from common.actions (docs/glossary.md), not '{{key}}'. Use a general verb such as Create, Save or Cancel, with no entity name.",
  dynamicKey:
    "Pass t() a literal 'common.actions.<verb>' key in a button label so lint can check it against docs/glossary.md.",
  dynamicLabel:
    "A button label is t('common.actions.<verb>'), not a variable. Inline the t() call so lint can check it against docs/glossary.md.",
  changesWhileBusy:
    "A button keeps its label while it works. Drop the '{{name}}' branch and let the disabled/loading prop show progress.",
}

const elementName = (name) => {
  if (name.type === "JSXIdentifier") return name.name
  if (name.type === "JSXMemberExpression") {
    return `${elementName(name.object)}.${name.property.name}`
  }
  return ""
}

const isButton = (name) => name === "Button" || name === "Button.Label"

const identifiersIn = (node, found = new Set()) => {
  if (!node || typeof node.type !== "string") return found
  if (node.type === "Identifier") found.add(node.name)
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent") continue
    if (Array.isArray(value))
      value.forEach((child) => identifiersIn(child, found))
    else if (value && typeof value.type === "string")
      identifiersIn(value, found)
  }
  return found
}

const busyIdentifiers = (buttonOpening) => {
  const names = new Set()
  for (const attribute of buttonOpening.attributes) {
    if (attribute.type !== "JSXAttribute") continue
    if (attribute.name.name !== "loading" && attribute.name.name !== "disabled")
      continue
    if (attribute.value?.type === "JSXExpressionContainer") {
      identifiersIn(attribute.value.expression, names)
    }
  }
  return names
}

const SELECTION_ATTRIBUTES = new Set([
  "aria-current",
  "aria-selected",
  "aria-pressed",
  "aria-checked",
])

const isSelectionControl = (buttonOpening) =>
  buttonOpening.attributes.some((attribute) => {
    if (attribute.type !== "JSXAttribute") return false
    const name = attribute.name.name
    if (SELECTION_ATTRIBUTES.has(name)) return true
    if (name !== "accessibilityRole" && name !== "role") return false
    return !(
      attribute.value?.type === "Literal" && attribute.value.value === "button"
    )
  })

const nearestButton = (element) => {
  for (let node = element; node; node = node.parent) {
    if (
      node.type === "JSXElement" &&
      elementName(node.openingElement.name) === "Button"
    ) {
      return node
    }
  }
  return undefined
}

const isTranslateCall = (node) =>
  node.type === "CallExpression" &&
  ((node.callee.type === "Identifier" && node.callee.name === "t") ||
    (node.callee.type === "MemberExpression" &&
      !node.callee.computed &&
      node.callee.property.name === "t"))

export const buttonLabelRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Button labels use the shared verb vocabulary in common.actions and never change while loading",
    },
    messages,
    schema: [],
  },
  create(context) {
    const checkExpression = (node, busy) => {
      switch (node.type) {
        case "Literal":
          if (typeof node.value === "string" && node.value.trim()) {
            context.report({ node, messageId: "hardcoded" })
          }
          return
        case "TemplateLiteral":
          context.report({ node, messageId: "hardcoded" })
          return
        case "Identifier":
          context.report({ node, messageId: "dynamicLabel" })
          return
        case "ConditionalExpression": {
          const busyName = [...identifiersIn(node.test)].find((name) =>
            busy.has(name)
          )
          if (busyName) {
            context.report({
              node,
              messageId: "changesWhileBusy",
              data: { name: busyName },
            })
            return
          }
          checkExpression(node.consequent, busy)
          checkExpression(node.alternate, busy)
          return
        }
        case "LogicalExpression":
          if (node.operator !== "&&") checkExpression(node.left, busy)
          checkExpression(node.right, busy)
          return
        case "CallExpression": {
          if (!isTranslateCall(node)) return
          const [key] = node.arguments
          if (key?.type !== "Literal" || typeof key.value !== "string") {
            context.report({ node, messageId: "dynamicKey" })
          } else if (!key.value.startsWith(ACTION_PREFIX)) {
            context.report({
              node,
              messageId: "notAction",
              data: { key: key.value },
            })
          }
          return
        }
        default:
      }
    }

    const checkLabelChildren = (element, busy) => {
      for (const child of element.children) {
        if (child.type === "JSXText") {
          if (child.value.trim())
            context.report({ node: child, messageId: "hardcoded" })
        } else if (child.type === "JSXExpressionContainer") {
          checkExpression(child.expression, busy)
        } else if (
          child.type === "JSXElement" &&
          elementName(child.openingElement.name) === "Typography"
        ) {
          checkLabelChildren(child, busy)
        }
      }
    }

    const propertyNamed = (object, name) =>
      object.properties.find(
        (property) =>
          property.type === "Property" &&
          !property.computed &&
          property.key.type === "Identifier" &&
          property.key.name === name
      )

    const checkAlertActions = (attribute) => {
      if (attribute.value?.type !== "JSXExpressionContainer") return
      const list = attribute.value.expression
      if (list.type !== "ArrayExpression") return
      for (const action of list.elements) {
        if (action?.type !== "ObjectExpression") continue
        const label = propertyNamed(action, "children")
        if (!label) continue
        const busy = new Set()
        for (const name of ["loading", "disabled"]) {
          const flag = propertyNamed(action, name)
          if (flag) identifiersIn(flag.value, busy)
        }
        checkExpression(label.value, busy)
      }
    }

    return {
      JSXAttribute(attribute) {
        if (
          attribute.name.name === "actions" &&
          elementName(attribute.parent.name) === "Alert"
        ) {
          checkAlertActions(attribute)
        }
      },
      JSXElement(element) {
        if (!isButton(elementName(element.openingElement.name))) return
        const button = nearestButton(element)
        if (button && isSelectionControl(button.openingElement)) return
        checkLabelChildren(
          element,
          button ? busyIdentifiers(button.openingElement) : new Set()
        )
      },
    }
  },
}

export const buttonLabelPlugin = {
  rules: { "button-label": buttonLabelRule },
}

export const buttonLabelConfig = {
  plugins: { krew: buttonLabelPlugin },
  rules: { "krew/button-label": "error" },
}
