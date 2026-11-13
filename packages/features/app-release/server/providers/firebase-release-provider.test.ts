import { DomainError } from "@krew/infra/errors"
import { exportPKCS8, generateKeyPair, jwtVerify, type CryptoKey } from "jose"
import { beforeAll, describe, expect, it } from "vitest"

import { FirebaseReleaseProvider } from "./firebase-release-provider"

const CLIENT_EMAIL = "releases@krew-dev.iam.gserviceaccount.com"
const APP_ID = "1:568847499876:android:cc50fcd19377211e5ed571"
const RELEASES_URL = `https://firebaseappdistribution.googleapis.com/v1/projects/568847499876/apps/${APP_ID}/releases?pageSize=1&orderBy=createTime+desc`

let privateKey: string
let publicKey: CryptoKey

beforeAll(async () => {
  const pair = await generateKeyPair("RS256", { extractable: true })
  privateKey = await exportPKCS8(pair.privateKey)
  publicKey = pair.publicKey
})

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  })

function setup(
  releasesResponse: () => Response,
  tokenResponse: () => Response = () =>
    json({ access_token: "token-1", expires_in: 3600 })
) {
  const calls: { url: string; init?: RequestInit }[] = []
  let now = Date.UTC(2026, 10, 5)
  const fakeFetch = async (input: URL | string, init?: RequestInit) => {
    const url = input.toString()
    calls.push({ url, init })
    return url.startsWith("https://oauth2.googleapis.com/token")
      ? tokenResponse()
      : releasesResponse()
  }
  const provider = new FirebaseReleaseProvider({
    serviceAccount: { clientEmail: CLIENT_EMAIL, privateKey },
    projectNumber: "568847499876",
    appIds: { android: APP_ID },
    fetch: fakeFetch,
    now: () => now,
  })
  return {
    provider,
    calls,
    advance: (ms: number) => {
      now += ms
    },
  }
}

const release = {
  name: `projects/568847499876/apps/${APP_ID}/releases/abc`,
  displayVersion: "1.2.0",
  buildVersion: "42",
  testingUri: "https://appdistribution.firebase.google.com/testerapps/abc",
  binaryDownloadUri: "https://storage.googleapis.com/signed",
  createTime: "2026-11-05T10:00:00Z",
}

describe("FirebaseReleaseProvider", () => {
  it("maps the newest release and asks for one, newest first", async () => {
    const { provider, calls } = setup(() => json({ releases: [release] }))

    expect(await provider.latestRelease("android")).toEqual({
      version: "1.2.0",
      buildNumber: 42,
      updateUrl: "https://appdistribution.firebase.google.com/testerapps/abc",
    })
    expect(calls[1]?.url).toBe(RELEASES_URL)
    expect(new Headers(calls[1]?.init?.headers).get("authorization")).toBe(
      "Bearer token-1"
    )
  })

  it("signs a JWT bearer assertion for the service account", async () => {
    const { provider, calls } = setup(() => json({ releases: [release] }))

    await provider.latestRelease("android")

    const form = new URLSearchParams(calls[0]?.init?.body?.toString())
    expect(form.get("grant_type")).toBe(
      "urn:ietf:params:oauth:grant-type:jwt-bearer"
    )
    const { payload } = await jwtVerify(
      form.get("assertion") ?? "",
      publicKey,
      {
        issuer: CLIENT_EMAIL,
        audience: "https://oauth2.googleapis.com/token",
        currentDate: new Date(Date.UTC(2026, 10, 5)),
      }
    )
    expect(payload.scope).toBe("https://www.googleapis.com/auth/cloud-platform")
  })

  it("reuses the access token until it is a minute from expiry", async () => {
    const { provider, calls, advance } = setup(() =>
      json({ releases: [release] })
    )

    await provider.latestRelease("android")
    advance(3600_000 - 61_000)
    await provider.latestRelease("android")
    expect(calls.filter((c) => c.url.includes("oauth2"))).toHaveLength(1)

    advance(2_000)
    await provider.latestRelease("android")
    expect(calls.filter((c) => c.url.includes("oauth2"))).toHaveLength(2)
  })

  it.each([{}, { releases: [] }])(
    "returns null when the app has no release: %j",
    async (body) => {
      const { provider } = setup(() => json(body))

      expect(await provider.latestRelease("android")).toBeNull()
    }
  )

  it.each([
    ["releases.list returns 403", () => json({ error: {} }, 403), undefined],
    [
      "a release has no testing link",
      () => json({ releases: [{ ...release, testingUri: undefined }] }),
      undefined,
    ],
    [
      "the token exchange returns 400",
      () => json({ releases: [release] }),
      () => json({ error: "invalid_grant" }, 400),
    ],
  ])("throws APP_RELEASE_UNAVAILABLE when %s", async (_, releases, token) => {
    const { provider } = setup(releases, token)

    const error = await provider.latestRelease("android").catch((e) => e)
    expect(error).toBeInstanceOf(DomainError)
    expect(error).toMatchObject({ code: "APP_RELEASE_UNAVAILABLE" })
  })
})
