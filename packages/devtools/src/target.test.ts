import { describe, expect, it } from "vitest"

import { parseTarget, resolveTargetUrl } from "./target"

describe("parseTarget", () => {
  it("defaults to local and rejects anything but local or prod", () => {
    expect(parseTarget(undefined)).toBe("local")
    expect(parseTarget("prod")).toBe("prod")
    expect(() => parseTarget("staging")).toThrow()
  })
})

describe("resolveTargetUrl", () => {
  const env = {
    DATABASE_URL: "postgres://u:secret@localhost:5432/krew",
    PROD_DATABASE_URL: "postgres://u:secret@ep-x.neon.tech/neondb",
  }

  it("reads each target from its own variable and labels it without the password", () => {
    expect(resolveTargetUrl("local", env).label).toBe(
      "local (localhost:5432/krew)"
    )
    expect(resolveTargetUrl("prod", env)).toEqual({
      url: env.PROD_DATABASE_URL,
      label: "prod (ep-x.neon.tech/neondb)",
    })
  })

  it("names the missing variable", () => {
    expect(() => resolveTargetUrl("prod", {})).toThrow("PROD_DATABASE_URL")
  })
})
