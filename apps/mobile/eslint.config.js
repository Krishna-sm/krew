const { defineConfig } = require("eslint/config")
const expoConfig = require("eslint-config-expo/flat")
const { restrictedImportsRule } = require("@krew/eslint-config/base")

module.exports = defineConfig([
  expoConfig,
  {
    rules: {
      ...restrictedImportsRule,
    },
  },
  {
    ignores: ["dist/*", ".rnstorybook/storybook.requires.ts"],
  },
])
