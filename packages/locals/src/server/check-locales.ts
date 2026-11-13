import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { defaultLocale, locales } from "../shared/locales"
import { namespaces } from "../shared/namespaces"

const currentFilePath = fileURLToPath(import.meta.url)
const currentDirPath = path.dirname(currentFilePath)

export function flattenKeys(
  obj: Record<string, unknown>,
  prefix = ""
): Map<string, string> {
  let result = new Map<string, string>()
  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (val && typeof val === "object" && !Array.isArray(val)) {
      const nested = flattenKeys(val as Record<string, unknown>, fullKey)
      result = new Map([...result, ...nested])
    } else {
      result.set(fullKey, String(val))
    }
  }
  return result
}

export function extractPlaceholders(str: string): string[] {
  const matches = str.match(/\{{1,2}(\w+)\}{1,2}/g) || []
  return matches.map((m) => m.replace(/[{}]/g, "")).sort()
}

export function runValidation(): void {
  const localesDir = path.resolve(currentDirPath, "../shared/locales")
  let hasErrors = false

  for (const ns of namespaces) {
    const sourceFile = path.join(localesDir, defaultLocale, `${ns}.json`)
    if (!fs.existsSync(sourceFile)) {
      console.error(
        `❌ Source file missing: shared/locales/${defaultLocale}/${ns}.json`
      )
      hasErrors = true
      continue
    }

    const sourceContent = JSON.parse(fs.readFileSync(sourceFile, "utf-8"))
    const sourceKeys = flattenKeys(sourceContent)

    for (const locale of locales) {
      if (locale === defaultLocale) continue

      const targetFile = path.join(localesDir, locale, `${ns}.json`)
      if (!fs.existsSync(targetFile)) {
        console.error(
          `❌ Locale "${locale}" is missing namespace file: ${ns}.json`
        )
        hasErrors = true
        continue
      }

      const targetContent = JSON.parse(fs.readFileSync(targetFile, "utf-8"))
      const targetKeys = flattenKeys(targetContent)

      for (const [key, sourceVal] of sourceKeys) {
        if (!targetKeys.has(key)) {
          console.error(
            `❌ [${locale}][${ns}] Missing translation key: "${key}"`
          )
          hasErrors = true
        } else {
          const targetVal = targetKeys.get(key)!
          const sourceParams = extractPlaceholders(sourceVal)
          const targetParams = extractPlaceholders(targetVal)
          if (JSON.stringify(sourceParams) !== JSON.stringify(targetParams)) {
            console.error(
              `❌ [${locale}][${ns}] Placeholder mismatch at "${key}": expected [${sourceParams.join(", ")}], found [${targetParams.join(", ")}]`
            )
            hasErrors = true
          }
        }
      }
    }
  }

  if (hasErrors) {
    console.error(
      "\n❌ Locale parity check failed. Fix errors above before committing."
    )
    process.exit(1)
  } else {
    console.log("✅ All locales verified successfully. Parity check passed.")
  }
}

if (import.meta.main) {
  runValidation()
}
