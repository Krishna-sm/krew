import type { AppRelease } from "@krew/contracts-app-release"
import { describe, expect, it } from "vitest"

import type { ReleaseProvider } from "../providers/release-provider"
import { AppReleaseService } from "./app-release-service"

const release = (buildNumber: number): AppRelease => ({
  version: "1.2.0",
  buildNumber,
  updateUrl: "https://appdistribution.firebase.google.com/testerapps/abc",
})

function setup() {
  let now = 0
  let next: AppRelease | null = release(1)
  let calls = 0
  const provider: ReleaseProvider = {
    latestRelease: async () => {
      calls++
      return next
    },
  }
  const service = new AppReleaseService(provider, () => now)
  return {
    service,
    calls: () => calls,
    publish: (value: AppRelease | null) => {
      next = value
    },
    advance: (ms: number) => {
      now += ms
    },
  }
}

describe("AppReleaseService", () => {
  it("serves the cached release for five minutes, then asks again", async () => {
    const t = setup()

    expect(await t.service.latestRelease("android")).toEqual(release(1))
    t.publish(release(2))
    t.advance(5 * 60_000 - 1)
    expect(await t.service.latestRelease("android")).toEqual(release(1))
    expect(t.calls()).toBe(1)

    t.advance(1)
    expect(await t.service.latestRelease("android")).toEqual(release(2))
    expect(t.calls()).toBe(2)
  })

  it("caches the absence of a release too", async () => {
    const t = setup()
    t.publish(null)

    expect(await t.service.latestRelease("android")).toBeNull()
    expect(await t.service.latestRelease("android")).toBeNull()
    expect(t.calls()).toBe(1)
  })

  it("does not cache a failure", async () => {
    let fail = true
    const service = new AppReleaseService({
      latestRelease: async () => {
        if (fail) throw new Error("Firebase down")
        return release(3)
      },
    })

    await expect(service.latestRelease("android")).rejects.toThrow()
    fail = false
    expect(await service.latestRelease("android")).toEqual(release(3))
  })
})
