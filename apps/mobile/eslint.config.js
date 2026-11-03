const { defineConfig } = require("eslint/config")
const expoConfig = require("eslint-config-expo/flat")
const {
  createRestrictedSyntaxRule,
  noHardcodedStringsSelectors,
  noRoleNameRule,
  noRoleNameSelectors,
  restrictedImportsRule,
  restrictedSyntaxRule,
} = require("@krew/eslint-config/base")

const mobileUiRestrictedSyntaxRule = createRestrictedSyntaxRule(
  noHardcodedStringsSelectors,
  noRoleNameSelectors
)

const testFiles = ["**/*.test.ts", "**/*.test.tsx", "**/*.test-d.ts"]

module.exports = defineConfig([
  expoConfig,
  {
    rules: {
      ...restrictedImportsRule,
      ...restrictedSyntaxRule,
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: testFiles,
    rules: {
      ...noRoleNameRule,
    },
  },
  {
    files: ["**/*.tsx", "**/*.stories.ts"],
    ignores: testFiles,
    rules: {
      ...mobileUiRestrictedSyntaxRule,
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
