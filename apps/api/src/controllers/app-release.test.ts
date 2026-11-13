import {
  latestReleaseResponseSchema,
  type AppRelease,
} from "@krew/contracts-app-release"
import { ROLE_IDS } from "@krew/db/schema"
import { DomainError } from "@krew/infra/errors"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestApp, type TestApp } from "../testing"

const release: AppRelease = {
  version: "1.2.0",
  buildNumber: 42,
  updateUrl: "https://appdistribution.firebase.google.com/testerapps/abc",
}

let t: TestApp

beforeAll(async () => {
  t = await createTestApp({
    releaseProvider: { latestRelease: async () => release },
  })
}, 30_000)

afterAll(async () => {
  await t.drop()
})

const getLatest = (cookie: string, query = "?platform=android") =>
  t.request(cookie, "GET", `/api/app-releases/latest${query}`)

describe("GET /api/app-releases/latest", () => {
  it("rejects a request with no session", async () => {
    const res = await t.app.request("/api/app-releases/latest?platform=android")

    expect(res.status).toBe(401)
  })

  it("returns the newest release to any signed-in user, cacheable by the client only", async () => {
    const { cookie } = await t.userWithRole(ROLE_IDS.employee, "+919000000101")

    const res = await getLatest(cookie)

    expect(res.status).toBe(200)
    expect(res.headers.get("cache-control")).toBe("private, max-age=300")
    expect(latestReleaseResponseSchema.parse(await res.json())).toEqual({
      release,
    })
  })

  it.each(["", "?platform=ios"])("rejects the query %j", async (query) => {
    const res = await getLatest(await t.signInSuperAdmin(), query)

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({ code: "INVALID_INPUT" })
  })
})

describe("GET /api/app-releases/latest from a fresh service cache", () => {
  it("returns release null when the app has none", async () => {
    const app = await createTestApp({
      releaseProvider: { latestRelease: async () => null },
    })
    try {
      const res = await getLatestFrom(app)
      expect(latestReleaseResponseSchema.parse(await res.json())).toEqual({
        release: null,
      })
    } finally {
      await app.drop()
    }
  }, 30_000)

  it("maps a provider failure to its domain error", async () => {
    const app = await createTestApp({
      releaseProvider: {
        latestRelease: async () => {
          throw new DomainError("APP_RELEASE_UNAVAILABLE", "Firebase down")
        },
      },
    })
    try {
      const res = await getLatestFrom(app)
      expect(res.status).toBe(500)
      expect(await res.json()).toMatchObject({
        code: "APP_RELEASE_UNAVAILABLE",
      })
    } finally {
      await app.drop()
    }
  }, 30_000)
})

async function getLatestFrom(app: TestApp) {
  return app.request(
    await app.signInSuperAdmin(),
    "GET",
    "/api/app-releases/latest?platform=android"
  )
}
