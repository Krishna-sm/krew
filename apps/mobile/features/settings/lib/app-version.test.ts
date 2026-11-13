import { describe, expect, it } from "vitest"

import { formatAppVersion } from "./app-version"

describe("formatAppVersion", () => {
  it.each([
    ["1.2.0", "42", "v1.2.0 (42)"],
    ["1.2.0", null, "v1.2.0"],
    ["1.2.0", "", "v1.2.0"],
    [null, "42", null],
    ["", "42", null],
  ])("formats version %j build %j as %j", (version, build, expected) => {
    expect(formatAppVersion(version, build)).toBe(expected)
  })
})
