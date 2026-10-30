import baseConfig, { restrictedSyntaxRule } from "@krew/eslint-config/base"

const [severity, ...syntaxRules] = restrictedSyntaxRule["no-restricted-syntax"]

export default [
  ...baseConfig,
  {
    files: ["src/components/button.tsx"],
    rules: {
      "no-restricted-syntax": [
        severity,
        ...syntaxRules.filter(
          (r) => r.selector !== "JSXOpeningElement[name.name='button']"
        ),
      ],
    },
  },
  {
    files: ["src/components/image.tsx"],
    rules: {
      "no-restricted-syntax": [
        severity,
        ...syntaxRules.filter(
          (r) => r.selector !== "JSXOpeningElement[name.name='img']"
        ),
      ],
    },
  },
]
