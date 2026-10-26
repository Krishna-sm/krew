import nextPlugin from "@next/eslint-plugin-next"
import baseConfig, { webTextRestrictionRule } from "./base.js"

export { webTextRestrictionRule }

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
