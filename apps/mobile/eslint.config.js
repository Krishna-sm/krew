const { defineConfig } = require("eslint/config")
const expoConfig = require("eslint-config-expo/flat")
const {
  restrictedImportsRule,
  restrictedSyntaxRule,
  uiRestrictedSyntaxRule,
} = require("@krew/eslint-config/base")

module.exports = defineConfig([
  expoConfig,
  {
    rules: {
      ...restrictedImportsRule,
      ...restrictedSyntaxRule,
    },
  },
  {
    files: ["**/*.tsx", "**/*.stories.ts"],
    rules: {
      ...uiRestrictedSyntaxRule,
    },
  },
  {
    ignores: [
      "dist/*",
      ".rnstorybook/storybook.requires.ts",
      "android/*",
      "ios/*",
    ],
  },
])
