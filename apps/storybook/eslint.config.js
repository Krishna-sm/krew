import baseConfig, { uiRestrictedSyntaxRule } from "@krew/eslint-config/base"
import storybook from "eslint-plugin-storybook"

export default [
  ...baseConfig,
  ...storybook.configs["flat/recommended"],
  {
    files: ["**/*.tsx", "**/*.stories.ts", "**/*.stories.tsx"],
    rules: {
      ...uiRestrictedSyntaxRule,
    },
  },
]
