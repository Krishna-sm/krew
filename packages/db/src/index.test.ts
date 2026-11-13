import { describe, expect, it } from "vitest"

import { createDb, serverlessPool } from "./index"

const url = "postgres://postgres:postgres@localhost:5432/krew"

describe("db client config", () => {
  it("keeps postgres defaults for a long-running server", () => {
    const { options } = createDb(url).$client
    expect(options.max).toBe(10)
    expect(options.prepare).toBe(true)
  })

  it("holds one connection without prepared statements behind a serverless pooler", () => {
    const { options } = createDb(url, serverlessPool).$client
    expect(options.max).toBe(1)
    expect(options.prepare).toBe(false)
  })
})
