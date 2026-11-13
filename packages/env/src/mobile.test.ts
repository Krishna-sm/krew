import { describe, expect, it } from "vitest"

import { createMobileEnv } from "./mobile"

const valid = {
  EXPO_PUBLIC_API_URL: "http://localhost:3001",
  EXPO_PUBLIC_STORYBOOK: "false",
}

describe("createMobileEnv", () => {
  it.each([
    ["true", true],
    ["false", false],
  ])("reads EXPO_PUBLIC_STORYBOOK=%s as %s", (flag, expected) => {
    expect(
      createMobileEnv({ ...valid, EXPO_PUBLIC_STORYBOOK: flag })
        .EXPO_PUBLIC_STORYBOOK
    ).toBe(expected)
  })

  it.each(Object.keys(valid))("throws when %s is missing", (key) => {
    expect(() => createMobileEnv({ ...valid, [key]: undefined })).toThrow()
  })

  it("throws on a storybook flag other than true or false", () => {
    expect(() =>
      createMobileEnv({ ...valid, EXPO_PUBLIC_STORYBOOK: "yes" })
    ).toThrow()
  })
})
