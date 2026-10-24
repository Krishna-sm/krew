import { describe, expect, it } from "vitest"
import { createWebEnv } from "./web"

const valid = {
  API_INTERNAL_URL: "http://localhost:3001",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  NEXT_PUBLIC_API_URL: "http://localhost:3001",
}

describe("createWebEnv", () => {
  it("parses a complete environment", () => {
    expect(createWebEnv(valid).NEXT_PUBLIC_API_URL).toBe(
      "http://localhost:3001"
    )
  })

  it.each(Object.keys(valid))("throws when %s is missing", (key) => {
    expect(() => createWebEnv({ ...valid, [key]: undefined })).toThrow()
  })

  it("throws when a url is invalid", () => {
    expect(() =>
      createWebEnv({ ...valid, API_INTERNAL_URL: "invalid-url" })
    ).toThrow()
  })
})
