import { describe, expect, it } from "vitest"

import { createDbEnv } from "./db"

describe("createDbEnv", () => {
  it("parses DATABASE_URL", () => {
    const url = "postgres://postgres:postgres@localhost:5432/krew"
    expect(createDbEnv({ DATABASE_URL: url }).DATABASE_URL).toBe(url)
  })

  it("throws when DATABASE_URL is missing", () => {
    expect(() => createDbEnv({})).toThrow()
  })

  it("throws when DATABASE_URL is not a url", () => {
    expect(() => createDbEnv({ DATABASE_URL: "not-a-url" })).toThrow()
  })
})
