import { afterEach, describe, expect, it, vi } from "vitest"

const env = {
  PORT: "",
  DATABASE_URL: "postgres://nobody:nothing@127.0.0.1:1/none",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "https://krew-api-pr-1.vercel.app",
  WEB_APP_URL: "https://web.test",
  CORS_ORIGINS: "https://web.test",
  OTEL_SERVICE_VERSION: "0.0.0-test",
  OTEL_EXPORTER_OTLP_ENDPOINT: "",
  OTEL_SAMPLING_RATE: "1",
  LOG_LEVEL: "error",
}

const load = async (overrides: Record<string, string> = {}) => {
  for (const [key, value] of Object.entries({ ...env, ...overrides }))
    vi.stubEnv(key, value)
  vi.resetModules()
  return (await import("./vercel")).default
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("vercel entry", () => {
  it("serves /health with no PORT and no collector", async () => {
    const app = await load()

    const res = await app.fetch(new Request("https://api.test/health"))

    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ status: "ok" })
  }, 15_000)

  it("allows only the configured CORS origins", async () => {
    const app = await load()

    const res = await app.fetch(
      new Request("https://api.test/health", {
        headers: { origin: "https://web.test" },
      })
    )

    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://web.test"
    )
  }, 15_000)

  it("fails the cold start when a required variable is missing", async () => {
    await expect(load({ BETTER_AUTH_SECRET: "" })).rejects.toThrow(
      "Invalid environment variables"
    )
  }, 15_000)
})
