import baseConfig from "@krew/eslint-config/base"

export default [
  ...baseConfig,
  {
    files: ["src/components/button.tsx", "src/components/image.tsx"],
    rules: {
      "no-restricted-syntax": "off",
    },
  },
]
