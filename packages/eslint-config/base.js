import js from "@eslint/js"
import eslintConfigPrettier from "eslint-config-prettier"
import turboPlugin from "eslint-plugin-turbo"
import tseslint from "typescript-eslint"

export const restrictedImportsRule = {
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "react-native",
          importNames: ["Text"],
          message:
            "Import Typography from '@krew/ui-native' instead of raw Text from 'react-native'.",
        },
        {
          name: "react-native",
          importNames: [
            "Button",
            "TouchableOpacity",
            "TouchableHighlight",
            "Pressable",
          ],
          message:
            "Import Button from '@krew/ui-native' instead of raw Button/TouchableOpacity/TouchableHighlight/Pressable from 'react-native'.",
        },
      ],
    },
  ],
}

export const webTextRestrictionRule = {
  "no-restricted-syntax": [
    "error",
    {
      selector: "JSXOpeningElement[name.name=/^(h[1-6]|p)$/]",
      message:
        "Use <Typography> from '@krew/ui' instead of raw <h1>-<h6> or <p> elements.",
    },
    {
      selector: "JSXOpeningElement[name.name='button']",
      message:
        "Import and use Button from '@krew/ui' instead of raw <button> elements.",
    },
  ],
}

export const baseConfig = [
  js.configs.recommended,
  eslintConfigPrettier,
  ...tseslint.configs.recommended,
  {
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      "turbo/no-undeclared-env-vars": [
        "error",
        { allowList: ["^PATH$", "^CI$"] },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { ignoreRestSiblings: true },
      ],
      ...restrictedImportsRule,
      ...webTextRestrictionRule,
    },
  },
  {
    ignores: [
      "dist/**",
      "build/**",
      ".next/**",
      "storybook-static/**",
      ".vercel/**",
      "node_modules/**",
      "coverage/**",
    ],
  },
]

export default baseConfig
