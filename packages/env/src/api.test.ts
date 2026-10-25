import { describe, expect, it } from "vitest"
import { createApiEnv } from "./api"

const valid = {
  PORT: "3001",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3001",
  WEB_APP_URL: "http://localhost:3000",
  CORS_ORIGINS: "http://localhost:3000, http://localhost:8081",
}

describe("createApiEnv", () => {
  it("parses a complete environment", () => {
    const env = createApiEnv(valid)
    expect(env.PORT).toBe(3001)
    expect(env.CORS_ORIGINS).toEqual([
      "http://localhost:3000",
      "http://localhost:8081",
    ])
  })

  it.each(Object.keys(valid).filter((key) => key !== "PORT"))(
    "throws when %s is missing",
    (key) => {
      expect(() => createApiEnv({ ...valid, [key]: undefined })).toThrow()
    }
  )

  it("defaults PORT to 3001 when it is unset, as on Vercel", () => {
    expect(createApiEnv({ ...valid, PORT: undefined }).PORT).toBe(3001)
  })

  it("throws when BETTER_AUTH_SECRET is shorter than 32 characters", () => {
    expect(() =>
      createApiEnv({ ...valid, BETTER_AUTH_SECRET: "a".repeat(31) })
    ).toThrow()
  })

  it("throws when one CORS origin is not a url", () => {
    expect(() =>
      createApiEnv({ ...valid, CORS_ORIGINS: "http://localhost:3000,*" })
    ).toThrow()
  })

  it("throws when PORT is not a positive integer", () => {
    expect(() => createApiEnv({ ...valid, PORT: "0" })).toThrow()
  })
})
