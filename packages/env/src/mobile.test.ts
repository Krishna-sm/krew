import { describe, expect, it } from "vitest"
import { createMobileEnv } from "./mobile"

describe("mobile env schema", () => {
  it("uses sensible defaults when runtimeEnv is empty", () => {
    const env = createMobileEnv({})
    expect(env.EXPO_PUBLIC_API_URL).toBe("http://localhost:3001")
    expect(env.EXPO_PUBLIC_STORYBOOK).toBe("false")
  })

  it("accepts storybook true flag", () => {
    const env = createMobileEnv({
      EXPO_PUBLIC_STORYBOOK: "true",
    })
    expect(env.EXPO_PUBLIC_STORYBOOK).toBe("true")
  })

  it("fails on invalid storybook flag", () => {
    expect(() =>
      createMobileEnv({
        EXPO_PUBLIC_STORYBOOK: "yes",
      })
    ).toThrow()
  })
})
