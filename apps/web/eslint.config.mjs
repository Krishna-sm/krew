import {
  restrictedImportsRule,
  restrictedSyntaxRule,
  uiRestrictedSyntaxRule,
} from "@krew/eslint-config/base"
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
    files: ["**/*.tsx", "**/*.stories.ts"],
    rules: {
      ...uiRestrictedSyntaxRule,
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
])
