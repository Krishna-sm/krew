import base from "@krew/eslint-config/base"

export default [
  ...base,
  {
    files: [
      "src/components/typography.tsx",
      "src/components/button.tsx",
      "src/components/input.tsx",
      "src/components/carousel.tsx",
      "src/components/bottom-sheet.tsx",
    ],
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
