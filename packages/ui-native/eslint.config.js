import base from "@krew/eslint-config/base"

export default [
  ...base,
  {
    files: [
      "src/components/typography.tsx",
      "src/components/button.tsx",
      "src/components/bottom-sheet.tsx",
      "src/components/carousel.tsx",
      "src/components/checkbox.tsx",
      "src/components/date-picker.tsx",
      "src/components/image.tsx",
      "src/components/input.tsx",
      "src/components/radio-group.tsx",
      "src/components/switch.tsx",
      "src/components/tab-bar.tsx",
      "src/components/time-picker.tsx",
      "src/components/toast.tsx",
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
