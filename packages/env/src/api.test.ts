import { describe, expect, it } from "vitest"
import { createApiEnv } from "./api"

describe("api env schema", () => {
  it("passes with valid inputs", () => {
    const env = createApiEnv({
      PORT: "3001",
      BETTER_AUTH_SECRET: "super-secret-key-12345",
      BETTER_AUTH_URL: "http://localhost:3001",
      WEB_APP_URL: "http://localhost:3000",
    })
    expect(env.PORT).toBe(3001)
    expect(env.BETTER_AUTH_SECRET).toBe("super-secret-key-12345")
    expect(env.BETTER_AUTH_URL).toBe("http://localhost:3001")
  })

  it("fails when BETTER_AUTH_SECRET is missing", () => {
    expect(() =>
      createApiEnv({
        BETTER_AUTH_URL: "http://localhost:3001",
        WEB_APP_URL: "http://localhost:3000",
      })
    ).toThrow()
  })

  it("fails when BETTER_AUTH_URL is invalid", () => {
    expect(() =>
      createApiEnv({
        BETTER_AUTH_SECRET: "secret",
        BETTER_AUTH_URL: "not-a-url",
        WEB_APP_URL: "http://localhost:3000",
      })
    ).toThrow()
  })
})
