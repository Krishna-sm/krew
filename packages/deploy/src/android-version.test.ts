import { describe, expect, it } from "vitest"

import { androidVersionCode } from "./android-version"

describe("androidVersionCode", () => {
  it("counts minutes since 2026, so each build is higher than the last", () => {
    expect(androidVersionCode(new Date("2026-01-01T00:10:00Z"))).toBe(10)
    expect(
      androidVersionCode(new Date("2026-11-07T12:00:00Z"))
    ).toBeGreaterThan(1)
  })

  it("stays under Google Play's 2100000000 limit for thousands of years", () => {
    expect(androidVersionCode(new Date("3000-01-01T00:00:00Z"))).toBeLessThan(
      2_100_000_000
    )
  })
})
