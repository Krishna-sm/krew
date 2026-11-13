import type { AppPlatform, AppRelease } from "@krew/contracts-app-release"
import { DomainError } from "@krew/infra/errors"
import { importPKCS8, SignJWT } from "jose"
import { z } from "zod"

import type { ReleaseProvider } from "./release-provider"

const TOKEN_URL = "https://oauth2.googleapis.com/token"
const SCOPE = "https://www.googleapis.com/auth/cloud-platform"
const API_URL = "https://firebaseappdistribution.googleapis.com/v1"
const TOKEN_LIFETIME_SECONDS = 3600
const TOKEN_REFRESH_MARGIN_MS = 60_000

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().positive(),
})

const listReleasesResponseSchema = z.object({
  releases: z
    .array(
      z.object({
        displayVersion: z.string().min(1),
        buildVersion: z.coerce.number().int().positive(),
        testingUri: z.url(),
      })
    )
    .optional(),
})

type Fetch = (input: URL | string, init?: RequestInit) => Promise<Response>

export interface FirebaseReleaseProviderOptions {
  serviceAccount: { clientEmail: string; privateKey: string }
  projectNumber: string
  appIds: Record<AppPlatform, string>
  fetch?: Fetch
  now?: () => number
}

export class FirebaseReleaseProvider implements ReleaseProvider {
  private token: { value: string; expiresAt: number } | null = null
  private readonly fetch: Fetch
  private readonly now: () => number

  constructor(private readonly options: FirebaseReleaseProviderOptions) {
    this.fetch = options.fetch ?? ((input, init) => fetch(input, init))
    this.now = options.now ?? Date.now
  }

  async latestRelease(platform: AppPlatform): Promise<AppRelease | null> {
    const appId = this.options.appIds[platform]
    const url = new URL(
      `${API_URL}/projects/${this.options.projectNumber}/apps/${appId}/releases`
    )
    url.searchParams.set("pageSize", "1")
    url.searchParams.set("orderBy", "createTime desc")

    const res = await this.fetch(url, {
      headers: { authorization: `Bearer ${await this.accessToken()}` },
    })
    const body = await this.readJson(res, "releases.list", { appId })
    const parsed = listReleasesResponseSchema.safeParse(body)
    if (!parsed.success) {
      throw unavailable("Firebase releases.list returned an unexpected body", {
        appId,
        issues: parsed.error.issues.map((issue) => issue.path.join(".")),
      })
    }

    const latest = parsed.data.releases?.[0]
    if (!latest) return null
    return {
      version: latest.displayVersion,
      buildNumber: latest.buildVersion,
      updateUrl: latest.testingUri,
    }
  }

  private async accessToken(): Promise<string> {
    if (this.token && this.now() < this.token.expiresAt) return this.token.value

    const { clientEmail, privateKey } = this.options.serviceAccount
    const issuedAt = Math.floor(this.now() / 1000)
    const assertion = await new SignJWT({ scope: SCOPE })
      .setProtectedHeader({ alg: "RS256", typ: "JWT" })
      .setIssuer(clientEmail)
      .setAudience(TOKEN_URL)
      .setIssuedAt(issuedAt)
      .setExpirationTime(issuedAt + TOKEN_LIFETIME_SECONDS)
      .sign(await importPKCS8(privateKey, "RS256"))

    const res = await this.fetch(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
    })
    const parsed = tokenResponseSchema.safeParse(
      await this.readJson(res, "token exchange", {})
    )
    if (!parsed.success) {
      throw unavailable("Google token exchange returned an unexpected body", {})
    }

    this.token = {
      value: parsed.data.access_token,
      expiresAt:
        this.now() + parsed.data.expires_in * 1000 - TOKEN_REFRESH_MARGIN_MS,
    }
    return this.token.value
  }

  private async readJson(
    res: Response,
    call: string,
    context: Record<string, unknown>
  ): Promise<unknown> {
    if (!res.ok) {
      throw unavailable(`Firebase ${call} failed with HTTP ${res.status}`, {
        ...context,
        status: res.status,
      })
    }
    return res.json()
  }
}

const unavailable = (message: string, details: Record<string, unknown>) =>
  new DomainError("APP_RELEASE_UNAVAILABLE", message, details)
