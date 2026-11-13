import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { locales } from "./locales"
import { namespaces } from "./namespaces"

const glossary = readFileSync(
  new URL("../../../../docs/glossary.md", import.meta.url),
  "utf8"
)

const glossaryKeys = [...glossary.matchAll(/^\| `([A-Za-z]+)` +\|/gm)].map(
  ([, key]) => key
)

const readNamespace = (locale: string, namespace: string): unknown =>
  JSON.parse(
    readFileSync(
      new URL(`./locales/${locale}/${namespace}.json`, import.meta.url),
      "utf8"
    )
  )

const keyPaths = (value: unknown, prefix = ""): string[] =>
  typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([key, child]) =>
        keyPaths(child, prefix ? `${prefix}.${key}` : key)
      )
    : [prefix]

describe("docs/glossary.md", () => {
  it("lists actions", () => {
    expect(glossaryKeys.length).toBeGreaterThan(0)
  })

  it.each(locales)("matches common.actions in %s", (locale) => {
    const common = readNamespace(locale, "common") as {
      actions: Record<string, string>
    }
    expect(Object.keys(common.actions)).toEqual(glossaryKeys)
  })

  it.each(locales)("has no loading label in %s", (locale) => {
    const loadingKeys = namespaces.flatMap((namespace) =>
      keyPaths(readNamespace(locale, namespace))
        .filter((path) =>
          /(^|\.)(submitting|saving|creating|deleting|archiving|transferring|applying|resending|verifying|signingIn)$/.test(
            path
          )
        )
        .map((path) => `${namespace}.${path}`)
    )
    expect(loadingKeys).toEqual([])
  })
})
