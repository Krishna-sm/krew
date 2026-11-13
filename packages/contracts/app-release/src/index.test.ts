import { describe, expect, it } from "vitest"

import { latestReleaseQuerySchema, latestReleaseResponseSchema } from "."

const release = {
  version: "1.2.0",
  buildNumber: 42,
  updateUrl: "https://appdistribution.firebase.google.com/testerapps/x",
}

describe("latestReleaseQuerySchema", () => {
  it("accepts android", () => {
    expect(latestReleaseQuerySchema.parse({ platform: "android" })).toEqual({
      platform: "android",
    })
  })

  it.each([{}, { platform: "ios" }])("rejects %j", (query) => {
    expect(latestReleaseQuerySchema.safeParse(query).success).toBe(false)
  })
})

describe("latestReleaseResponseSchema", () => {
  it.each([{ release }, { release: null }])("accepts %j", (body) => {
    expect(latestReleaseResponseSchema.parse(body)).toEqual(body)
  })

  it.each([
    { release: { ...release, buildNumber: 0 } },
    { release: { ...release, buildNumber: 1.5 } },
    { release: { ...release, updateUrl: "not a url" } },
    { release: { ...release, binaryDownloadUri: "https://x" } },
    {},
  ])("rejects %j", (body) => {
    expect(latestReleaseResponseSchema.safeParse(body).success).toBe(false)
  })
})
