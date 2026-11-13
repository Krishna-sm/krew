import { describe, expect, it } from "vitest"

import {
  keysFor,
  missingRequired,
  parseEnvFile,
  withMissing,
} from "./deploy-env"

describe("parseEnvFile", () => {
  it("reads plain, quoted and exported values and skips comments", () => {
    expect(
      parseEnvFile(
        "# comment\nA=1\nexport B='two words'\nC=\"x=y\"\n\nnot a line\n"
      )
    ).toEqual(
      new Map([
        ["A", "1"],
        ["B", "two words"],
        ["C", "x=y"],
      ])
    )
  })
})

describe("withMissing", () => {
  it("appends only keys the file lacks, never overwriting", () => {
    const next = withMissing(
      "A=keep",
      new Map([
        ["A", "replace"],
        ["B", "new value"],
        ["C", ""],
      ])
    )
    expect(next).toBe("A=keep\nB='new value'\n")
  })

  it("returns the file untouched when nothing is missing", () => {
    expect(withMissing("A=1\n", new Map([["A", "2"]]))).toBe("A=1\n")
  })

  it("round-trips a value with a single quote", () => {
    const next = withMissing("", new Map([["A", "it's"]]))
    expect(parseEnvFile(next).get("A")).toBe("it's")
  })
})

describe("keys per target", () => {
  it("asks production for the database and preview for Neon", () => {
    const production = keysFor("production").map((key) => key.name)
    const preview = keysFor("preview").map((key) => key.name)
    expect(production).toContain("DATABASE_MIGRATION_URL")
    expect(production).not.toContain("NEON_API_KEY")
    expect(preview).toContain("NEON_API_KEY")
    expect(preview).not.toContain("DATABASE_URL")
  })

  it("lists required keys that are missing or empty, skipping optional ones", () => {
    const env = new Map([
      ["VERCEL_TOKEN", ""],
      ["NEON_API_KEY", "x"],
    ])
    const missing = missingRequired("preview", env)
    expect(missing).toContain("VERCEL_TOKEN")
    expect(missing).not.toContain("NEON_API_KEY")
    expect(missing).not.toContain("FIREBASE_API_SERVICE_ACCOUNT")
  })
})
