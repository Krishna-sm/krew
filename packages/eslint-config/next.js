import nextPlugin from "@next/eslint-plugin-next"
import baseConfig from "./base.js"

/**
 * An ESLint configuration for Next.js applications in Krew.
 */
export const nextJsConfig = [
  ...baseConfig,
  {
    plugins: {
      "@next/next": nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },
]

export default nextJsConfig
