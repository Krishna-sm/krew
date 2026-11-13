import { describe, expect, it } from "vitest"

import { createWebEnv } from "./web"

const required = {
  API_INTERNAL_URL: "http://localhost:3001",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  NEXT_PUBLIC_API_URL: "http://localhost:3001",
}

const valid = { ...required, NEXT_PUBLIC_IMAGE_HOST: "cdn.krew.app" }

describe("createWebEnv", () => {
  it("parses a complete environment", () => {
    expect(createWebEnv(valid).NEXT_PUBLIC_API_URL).toBe(
      "http://localhost:3001"
    )
  })

  it.each(Object.keys(required))("throws when %s is missing", (key) => {
    expect(() => createWebEnv({ ...valid, [key]: undefined })).toThrow()
  })

  it("throws when a url is invalid", () => {
    expect(() =>
      createWebEnv({ ...valid, API_INTERNAL_URL: "invalid-url" })
    ).toThrow()
  })

  it("allows the image host to be empty", () => {
    expect(
      createWebEnv({ ...valid, NEXT_PUBLIC_IMAGE_HOST: "" })
        .NEXT_PUBLIC_IMAGE_HOST
    ).toBeUndefined()
  })

  it("throws when the image host is a url instead of a hostname", () => {
    expect(() =>
      createWebEnv({ ...valid, NEXT_PUBLIC_IMAGE_HOST: "https://cdn.krew.app" })
    ).toThrow()
  })
})
