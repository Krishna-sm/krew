import { describe, expect, it } from "vitest"
import { createWebEnv } from "./web"

describe("web env schema", () => {
  it("uses sensible defaults when runtimeEnv has undefined values", () => {
    const env = createWebEnv({
      API_INTERNAL_URL: undefined,
      NEXT_PUBLIC_APP_URL: undefined,
      NEXT_PUBLIC_API_URL: undefined,
    })
    expect(env.API_INTERNAL_URL).toBe("http://localhost:3001")
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000")
    expect(env.NEXT_PUBLIC_API_URL).toBe("http://localhost:3001")
  })

  it("fails on invalid url", () => {
    expect(() =>
      createWebEnv({
        API_INTERNAL_URL: "invalid-url",
        NEXT_PUBLIC_APP_URL: undefined,
        NEXT_PUBLIC_API_URL: undefined,
      })
    ).toThrow()
  })
})
