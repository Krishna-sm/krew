const { defineConfig } = require("eslint/config")
const expoConfig = require("eslint-config-expo/flat")
const {
  restrictedImportsRule,
  restrictedSyntaxRule,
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
    ignores: ["dist/*", ".rnstorybook/storybook.requires.ts"],
  },
])
