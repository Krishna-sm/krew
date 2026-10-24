import { describe, expect, it } from "vitest"
import { createDb } from "./index"

describe("db client config", () => {
  it("initializes drizzle db instance with connection string", () => {
    const db = createDb("postgres://postgres:postgres@localhost:5432/krew")
    expect(db).toBeDefined()
    expect(typeof db.select).toBe("function")
  })
})
