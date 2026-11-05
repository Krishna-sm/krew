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
            "Import Typography from '@krew/ui-native/components/typography' instead of raw Text from 'react-native'.",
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
            "Import Button from '@krew/ui-native/components/button' instead of raw Button/TouchableOpacity/TouchableHighlight/Pressable from 'react-native'.",
        },
        {
          name: "react-native",
          importNames: ["Alert"],
          message:
            "Import Alert from '@krew/ui-native/components/alert' instead of Alert from 'react-native'.",
        },
        {
          name: "react-native",
          importNames: ["Image", "ImageBackground"],
          message: "Use Image from '@krew/ui-native/components/image'.",
        },
        {
          name: "expo-image",
          message: "Use Image from '@krew/ui-native/components/image'.",
        },
        {
          name: "next/image",
          message:
            "Use Image from '@krew/ui/components/image', or from '@/components/image' in apps/web. Only apps/web/components/image.tsx imports next/image.",
        },
        {
          name: "next/legacy/image",
          message:
            "Use Image from '@krew/ui/components/image', or from '@/components/image' in apps/web. Only apps/web/components/image.tsx imports next/image.",
        },
      ],
      patterns: [
        {
          regex: "^@krew/(ui|ui-native|ui-shared)$",
          message:
            "Import from the specific subpath (e.g. '@krew/ui/components/button') instead of the package root.",
        },
      ],
    },
  ],
}

export const restrictedSyntaxRule = {
  "no-restricted-syntax": [
    "error",
    {
      selector:
        ":matches(ImportSpecifier[imported.name=/^[fF]orwardRef/], ImportDefaultSpecifier[local.name='forwardRef'], CallExpression[callee.name='forwardRef'], MemberExpression[object.name='React'][property.name=/^[fF]orwardRef/], TSQualifiedName[left.name='React'][right.name=/^[fF]orwardRef/])",
      message:
        "React.forwardRef is deprecated in React 19. Accept ref directly as a component prop.",
    },
    {
      selector: "JSXOpeningElement[name.name=/^(h[1-6]|p)$/]",
      message:
        "Use <Typography> from '@krew/ui/components/typography' instead of raw <h1>-<h6> or <p> elements.",
    },
    {
      selector: "JSXOpeningElement[name.name='button']",
      message:
        "Import and use Button from '@krew/ui/components/button' instead of raw <button> elements.",
    },
    {
      selector: "JSXOpeningElement[name.name='img']",
      message:
        "Use Image from '@krew/ui/components/image', or from '@/components/image' in apps/web.",
    },
    {
      selector:
        ":matches(MemberExpression, JSXMemberExpression)[object.name='Animated'][property.name=/^(Image|ImageBackground)$/]",
      message: "Use Image from '@krew/ui-native/components/image'.",
    },
    {
      selector:
        "CallExpression[callee.property.name='createAnimatedComponent'][arguments.0.name=/^(Image|ImageBackground)$/]",
      message: "Use Image from '@krew/ui-native/components/image'.",
    },
    {
      selector:
        "MemberExpression[object.name=/^(window|globalThis)$/][property.name=/^(confirm|prompt|alert)$/]",
      message:
        "Use Alert from '@krew/ui/components/alert' instead of window.alert, window.confirm or window.prompt.",
    },
    {
      selector: "CallExpression[callee.name=/^(confirm|prompt|alert)$/]",
      message:
        "Use Alert from '@krew/ui/components/alert' instead of alert(), confirm() or prompt().",
    },
    {
      selector:
        "MemberExpression[property.name='Alert'][object.name=/^(ReactNative|RN)$/]",
      message:
        "Import Alert from '@krew/ui-native/components/alert' instead of Alert from 'react-native'.",
    },
  ],
}

export const noHardcodedStringsSelectors = [
  {
    selector: ":matches(JSXElement, JSXFragment) > JSXText[value=/[^\\s]/]",
    message:
      "Hardcoded string in JSX text is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t()).",
  },
  {
    selector:
      ":matches(JSXElement, JSXFragment) > JSXExpressionContainer > :matches(Literal[value=/[^\\s]/], TemplateLiteral)",
    message:
      "Hardcoded string in JSX expression is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t()).",
  },
  {
    selector:
      "JSXAttribute[name.name='children'] > :matches(Literal[value=/[^\\s]/], TemplateLiteral)",
    message:
      "Hardcoded string in children prop is not allowed in UI. Use localization via '@krew/locals' (e.g. useT() or t()).",
  },
]

export const noHardcodedStringsRule = {
  "no-restricted-syntax": ["error", ...noHardcodedStringsSelectors],
}

export const createRestrictedSyntaxRule = (...extraSelectors) => ({
  "no-restricted-syntax": [
    "error",
    ...restrictedSyntaxRule["no-restricted-syntax"].slice(1),
    ...extraSelectors.flat(),
  ],
})

export const uiRestrictedSyntaxRule = createRestrictedSyntaxRule(
  noHardcodedStringsSelectors
)

export const clientRestrictedImportsRule = {
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "react-dom",
          message:
            "@krew/feature-access-control/client is UI-agnostic and must not import react-dom.",
        },
        {
          name: "react-native",
          message:
            "@krew/feature-access-control/client is UI-agnostic and must not import react-native.",
        },
      ],
      patterns: [
        {
          regex: "^@krew/(ui|ui-native)(/.*)?$",
          message:
            "@krew/feature-access-control/client is UI-agnostic and must not import @krew/ui or @krew/ui-native.",
        },
      ],
    },
  ],
}

const noInlineParsingSelectors = [
  {
    selector:
      "CallExpression[callee.property.name=/^(safeParse|parse|safeParseAsync|parseAsync)$/]:not([callee.object.name='JSON'])",
    message:
      "Validate input at the route with validate(target, schema) from apps/api/src/middleware/validate.ts and read c.req.valid(target). Controllers and feature services take parsed contract types and never parse.",
  },
]

const roleName = "/^(super_admin|admin|manager|employee)$/"

const roleNameMessage =
  "Never branch on a role name. Guard a route with withPolicy(resource, action) and check access with can() from @krew/feature-access-control/server (docs/access-control.md)."

export const noRoleNameSelectors = [
  {
    selector: `BinaryExpression[operator=/^[!=]==?$/] > Literal[value=${roleName}]`,
    message: roleNameMessage,
  },
  {
    selector: `SwitchCase > Literal.test[value=${roleName}]`,
    message: roleNameMessage,
  },
  {
    selector: `CallExpression[callee.property.name='includes'] > MemberExpression.callee > ArrayExpression.object > Literal[value=${roleName}]`,
    message: roleNameMessage,
  },
]

export const noRoleNameRule = createRestrictedSyntaxRule(noRoleNameSelectors)

const controllerAndServiceRule = createRestrictedSyntaxRule(
  noInlineParsingSelectors,
  noRoleNameSelectors
)

const testFiles = ["**/*.test.ts", "**/*.test.tsx", "**/*.test-d.ts"]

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
      ...restrictedSyntaxRule,
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: [...testFiles, "**/seed/**", "src/seed/**"],
    rules: noRoleNameRule,
  },
  {
    files: [
      "packages/features/access-control/client/**/*.{ts,tsx}",
      "client/**/*.{ts,tsx}",
    ],
    ignores: testFiles,
    rules: clientRestrictedImportsRule,
  },
  {
    files: ["src/controllers/**/*.ts", "server/**/*.ts"],
    ignores: testFiles,
    rules: controllerAndServiceRule,
  },
  {
    files: ["server/providers/**/*.ts"],
    ignores: testFiles,
    rules: noRoleNameRule,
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
