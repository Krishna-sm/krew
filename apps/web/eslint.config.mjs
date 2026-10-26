import {
  restrictedImportsRule,
  restrictedSyntaxRule,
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
          name: "@krew/ui",
          importNames: ["Image", "ImageProvider", "Avatar", "AvatarGroup"],
          message:
            "Import Image from '@/components/image' and Avatar/AvatarGroup from '@/components/avatar', which load through next/image.",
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
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
])
