import fs from "node:fs"
import path from "node:path"

import type { LocalesRegistry, TranslationEntry } from "./types"

const PARAM_REGEX = /\{{1,2}(\w+)\}{1,2}/g

export function extractPlaceholders(template: string): string[] {
  const params = new Set<string>()
  let match: RegExpExecArray | null
  PARAM_REGEX.lastIndex = 0
  while ((match = PARAM_REGEX.exec(template)) !== null) {
    if (match[1]) params.add(match[1])
  }
  return Array.from(params)
}

export function findLocalesDirectory(
  startDir: string = process.cwd()
): string | null {
  let current = path.resolve(startDir)
  while (true) {
    const candidate = path.join(current, "packages/locals/src/shared/locales")
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate
    }
    const parent = path.dirname(current)
    if (parent === current) break
    current = parent
  }
  return null
}

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  )
  for (let i = 0; i <= m; i++) dp[i]![0] = i
  for (let j = 0; j <= n; j++) dp[0]![j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i]![j] = dp[i - 1]![j - 1]!
      } else {
        dp[i]![j] =
          1 + Math.min(dp[i - 1]![j]!, dp[i]![j - 1]!, dp[i - 1]![j - 1]!)
      }
    }
  }
  return dp[m]![n]!
}

function flattenJson(
  obj: unknown,
  prefix = ""
): Array<{ subKey: string; value: string }> {
  const result: Array<{ subKey: string; value: string }> = []
  if (obj === null || typeof obj !== "object") return result

  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (typeof val === "string") {
      result.push({ subKey: fullKey, value: val })
    } else if (typeof val === "object" && val !== null) {
      result.push(...flattenJson(val, fullKey))
    }
  }
  return result
}

export function createLocalesRegistry(localesDir: string): LocalesRegistry {
  let fileMtimes = new Map<string, number>()
  let entries = new Map<string, TranslationEntry>()
  let lastCheckTime = 0

  function loadAll(): void {
    const newEntries = new Map<string, TranslationEntry>()
    const newMtimes = new Map<string, number>()

    if (!fs.existsSync(localesDir)) return

    const localeDirs = fs
      .readdirSync(localesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)

    const defaultLocale = localeDirs.includes("en") ? "en" : localeDirs[0]
    if (!defaultLocale) return

    const defaultPath = path.join(localesDir, defaultLocale)
    const jsonFiles = fs
      .readdirSync(defaultPath)
      .filter((f) => f.endsWith(".json"))

    for (const jsonFile of jsonFiles) {
      const namespace = jsonFile.replace(/\.json$/, "")
      const filePath = path.join(defaultPath, jsonFile)
      const stat = fs.statSync(filePath)
      newMtimes.set(filePath, stat.mtimeMs)

      try {
        const raw = fs.readFileSync(filePath, "utf8")
        const parsed = JSON.parse(raw)
        const flattened = flattenJson(parsed)

        for (const item of flattened) {
          const fullKey = `${namespace}.${item.subKey}`
          newEntries.set(fullKey, {
            key: fullKey,
            namespace,
            subKey: item.subKey,
            value: item.value,
            alternateValues: {},
            params: extractPlaceholders(item.value),
            filePath,
          })
        }
      } catch {
        // Skip malformed JSON gracefully
      }
    }

    // Load alternate locales (e.g. "hi")
    for (const locale of localeDirs) {
      if (locale === defaultLocale) continue
      const altPath = path.join(localesDir, locale)
      const altFiles = fs
        .readdirSync(altPath)
        .filter((f) => f.endsWith(".json"))

      for (const jsonFile of altFiles) {
        const namespace = jsonFile.replace(/\.json$/, "")
        const filePath = path.join(altPath, jsonFile)
        const stat = fs.statSync(filePath)
        newMtimes.set(filePath, stat.mtimeMs)

        try {
          const raw = fs.readFileSync(filePath, "utf8")
          const parsed = JSON.parse(raw)
          const flattened = flattenJson(parsed)

          for (const item of flattened) {
            const fullKey = `${namespace}.${item.subKey}`
            const existing = newEntries.get(fullKey)
            if (existing) {
              existing.alternateValues[locale] = item.value
            }
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }

    entries = newEntries
    fileMtimes = newMtimes
    lastCheckTime = Date.now()
  }

  loadAll()

  function reloadIfChanged(): void {
    const now = Date.now()
    if (now - lastCheckTime < 500) return
    lastCheckTime = now

    let changed = false
    for (const [filePath, mtime] of fileMtimes.entries()) {
      try {
        const stat = fs.statSync(filePath)
        if (stat.mtimeMs !== mtime) {
          changed = true
          break
        }
      } catch {
        changed = true
        break
      }
    }

    if (changed) {
      loadAll()
    }
  }

  return {
    get entries() {
      return entries
    },
    localesDir,
    getEntry(key: string) {
      reloadIfChanged()
      return entries.get(key)
    },
    hasKey(key: string) {
      reloadIfChanged()
      return entries.has(key)
    },
    findSimilarKeys(invalidKey: string, maxSuggestions = 3) {
      reloadIfChanged()
      const scored: Array<{ key: string; distance: number }> = []
      for (const key of entries.keys()) {
        const distance = levenshtein(invalidKey, key)
        if (distance <= Math.max(3, Math.floor(invalidKey.length * 0.4))) {
          scored.push({ key, distance })
        }
      }
      scored.sort((a, b) => a.distance - b.distance)
      return scored.slice(0, maxSuggestions).map((s) => s.key)
    },
    reloadIfChanged,
  }
}
