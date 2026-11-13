import { createDb } from "@krew/db"
import { noReleaseProvider } from "@krew/feature-app-release/server"
import { consoleOtpSender, createAuth } from "@krew/feature-auth/server"
import { createLogger } from "@krew/infra/o11y"
import { describe, expect, it } from "vitest"

import { createApp } from "./app"
import { createServices } from "./services"

const db = createDb("postgres://nobody:nothing@127.0.0.1:1/none")
const app = createApp({
  corsOrigins: ["http://localhost:3000"],
  serviceVersion: "0.0.0-test",
  auth: createAuth(db, {
    secret: "a".repeat(32),
    baseURL: "http://localhost:3001",
    trustedOrigins: ["http://localhost:3000"],
    otpSender: consoleOtpSender,
  }),
  services: createServices({ db, releaseProvider: noReleaseProvider }),
  logger: createLogger("krew-api-test", "fatal"),
})

const preflight = (origin: string) =>
  app.request("/health", {
    method: "OPTIONS",
    headers: { Origin: origin, "Access-Control-Request-Method": "GET" },
  })

describe("createApp CORS", () => {
  it("allows a configured origin with credentials", async () => {
    const res = await preflight("http://localhost:3000")
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "http://localhost:3000"
    )
    expect(res.headers.get("access-control-allow-credentials")).toBe("true")
  })

  it("does not allow an origin outside the list", async () => {
    const res = await preflight("https://evil.example")
    expect(res.headers.get("access-control-allow-origin")).toBeNull()
  })

  it("does not reflect the origin on a simple request from an unknown site", async () => {
    const res = await app.request("/health", {
      headers: { Origin: "https://evil.example" },
    })
    expect(res.status).toBe(200)
    expect(res.headers.get("access-control-allow-origin")).toBeNull()
  })
})

describe("createApp auth mount", () => {
  it("serves better-auth under /api/auth", async () => {
    const res = await app.request("/api/auth/ok")
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
  })

  it("lets the web app call auth with credentials", async () => {
    const res = await app.request("/api/auth/phone-number/send-otp", {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:3000",
        "Access-Control-Request-Method": "POST",
      },
    })
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "http://localhost:3000"
    )
    expect(res.headers.get("access-control-allow-credentials")).toBe("true")
  })
})

describe("createApp api mount", () => {
  it("rejects an unauthenticated request to /api/* with 401 without leaking existence", async () => {
    const res = await app.request("/api/nonexistent")
    expect(res.status).toBe(401)
    expect(await res.json()).toMatchObject({ code: "UNAUTHORIZED" })
  })
})
