import baseConfig, { restrictedSyntaxRule } from "@krew/eslint-config/base"
import storybook from "eslint-plugin-storybook"

const [severity, ...syntaxRules] = restrictedSyntaxRule["no-restricted-syntax"]

export default [
  ...baseConfig,
  ...storybook.configs["flat/recommended"],
  {
    files: ["src/components/button/button.tsx"],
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
    files: ["src/components/image/image.tsx"],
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
