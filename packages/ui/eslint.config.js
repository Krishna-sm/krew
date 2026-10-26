import baseConfig from "@krew/eslint-config/base"

export default [
  ...baseConfig,
  {
    files: ["src/components/button.tsx"],
    rules: {
      "no-restricted-syntax": "off",
    },
  },
]
