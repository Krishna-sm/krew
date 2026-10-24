import { describe, expect, it } from "vitest"
import { createDbEnv } from "./db"

describe("db env schema", () => {
  it("passes with valid DATABASE_URL", () => {
    const env = createDbEnv({
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/krew",
    })
    expect(env.DATABASE_URL).toBe(
      "postgres://postgres:postgres@localhost:5432/krew"
    )
  })

  it("fails when DATABASE_URL is missing", () => {
    expect(() => createDbEnv({})).toThrow()
  })

  it("fails when DATABASE_URL is not a valid url", () => {
    expect(() => createDbEnv({ DATABASE_URL: "not-a-url" })).toThrow()
  })
})
