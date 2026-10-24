import nextPlugin from "@next/eslint-plugin-next"
import baseConfig from "./base.js"

export const webTextRestrictionRule = {
  "no-restricted-syntax": [
    "error",
    {
      selector:
        "JSXOpeningElement[name.name=/^(h[1-6]|p)$/]:not(:has(JSXAttribute[name.name='className']))",
      message:
        "Prefer using <Typography> from '@krew/ui' or provide styling classes to raw text elements.",
    },
    {
      selector: "JSXOpeningElement[name.name='button']",
      message:
        "Import and use Button from '@krew/ui' instead of raw <button> elements.",
    },
  ],
}

export const nextJsConfig = [
  ...baseConfig,
  {
    plugins: {
      "@next/next": nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
      ...webTextRestrictionRule,
    },
  },
]

export default nextJsConfig
