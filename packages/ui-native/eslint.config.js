import base from "@krew/eslint-config/base"

export default [
  ...base,
  {
    files: ["src/components/*"],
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
