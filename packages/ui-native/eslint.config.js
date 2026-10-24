import base from "@krew/eslint-config/base"

export default [
  ...base,
  {
    files: ["**/*.cjs"],
    languageOptions: {
      globals: {
        module: "readonly",
      },
    },
  },
]
