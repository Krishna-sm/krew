import base from "@krew/eslint-config/base"

export default [
  ...base,
  {
    files: ["src/components/*.tsx"],
    ignores: ["src/components/*.stories.tsx", "src/components/*.test.tsx"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    files: ["**/*.cjs"],
    languageOptions: {
      globals: {
        module: "readonly",
      },
    },
  },
]
