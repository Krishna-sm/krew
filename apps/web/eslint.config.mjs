import {
  createRestrictedSyntaxRule,
  noHardcodedStringsSelectors,
  noRoleNameRule,
  noRoleNameSelectors,
  restrictedImportsRule,
  restrictedSyntaxRule,
} from "@krew/eslint-config/base"
import { buttonLabelConfig } from "@krew/eslint-config/button-label"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import { defineConfig, globalIgnores } from "eslint/config"

const [level, options] = restrictedImportsRule["no-restricted-imports"]

const webRestrictedImportsRule = {
  "no-restricted-imports": [
    level,
    {
      ...options,
      paths: [
        ...options.paths,
        {
          name: "@krew/ui/components/image",
          message:
            "Import Image from '@/components/image', which loads through next/image.",
        },
        {
          name: "@krew/ui/components/avatar",
          message:
            "Import Avatar/AvatarGroup from '@/components/avatar', which loads through next/image.",
        },
      ],
    },
  ],
}

const webUiRestrictedSyntaxRule = createRestrictedSyntaxRule(
  noHardcodedStringsSelectors,
  noRoleNameSelectors
)

const testFiles = ["**/*.test.ts", "**/*.test.tsx", "**/*.test-d.ts"]

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      ...webRestrictedImportsRule,
      ...restrictedSyntaxRule,
    },
  },
  {
    files: ["components/image.tsx"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    files: ["components/avatar.tsx"],
    rules: {
      ...restrictedImportsRule,
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: testFiles,
    rules: {
      ...noRoleNameRule,
    },
  },
  {
    files: ["**/*.tsx", "**/*.stories.ts"],
    ignores: testFiles,
    rules: {
      ...webUiRestrictedSyntaxRule,
    },
  },
  {
    files: ["**/*.tsx"],
    ignores: testFiles,
    ...buttonLabelConfig,
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
])
