import { spawn } from "node:child_process"
import { createServer } from "node:net"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

const entry = fileURLToPath(new URL("./index.ts", import.meta.url))

const freePort = () =>
  new Promise<number>((resolve) => {
    const probe = createServer().listen(0, () => {
      const address = probe.address()
      probe.close(() =>
        resolve(typeof address === "object" && address ? address.port : 0)
      )
    })
  })

const baseEnv = (port: number) => ({
  PATH: process.env.PATH,
  PORT: String(port),
  DATABASE_URL: "postgres://nobody:nothing@127.0.0.1:1/none",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3001",
  WEB_APP_URL: "http://localhost:3000",
  CORS_ORIGINS: "http://localhost:3000",
  OTP_CHANNEL: "console",
  SMTP_HOST: "smtp.test",
  SMTP_PORT: "465",
  SMTP_USER: "krew@web.test",
  SMTP_PASS: "smtp-password",
  EMAIL_FROM: "Krew <krew@web.test>",
  OTEL_SERVICE_VERSION: "0.0.0-test",
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://127.0.0.1:9",
  OTEL_SAMPLING_RATE: "1",
  LOG_LEVEL: "error",
})

const run = (env: Record<string, string | undefined>) => {
  const child = spawn("bun", [entry], {
    env: Object.fromEntries(
      Object.entries(env).filter(([, value]) => value !== undefined)
    ),
  })
  let output = ""
  child.stdout.on("data", (d: Buffer) => (output += d.toString()))
  child.stderr.on("data", (d: Buffer) => (output += d.toString()))
  const exited = new Promise<number | null>((resolve) =>
    child.on("exit", resolve)
  )
  return { child, exited, output: () => output }
}

const waitForHealth = async (port: number) => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const res = await fetch(`http://127.0.0.1:${port}/health`).catch(
      () => undefined
    )
    if (res?.ok) return res
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  throw new Error(`krew-api never answered /health on port ${port}`)
}

describe("api entry", () => {
  it("refuses to start and names the variable when one is missing", async () => {
    const port = await freePort()
    const proc = run({ ...baseEnv(port), BETTER_AUTH_SECRET: undefined })

    expect(await proc.exited).not.toBe(0)
    expect(proc.output()).toContain("BETTER_AUTH_SECRET")
  }, 15_000)

  it("serves /health and exits 0 on SIGTERM even when the collector is down", async () => {
    const port = await freePort()
    const proc = run(baseEnv(port))

    const res = await waitForHealth(port)
    expect(await res.json()).toMatchObject({ status: "ok" })

    proc.child.kill("SIGTERM")
    expect(await proc.exited).toBe(0)
  }, 15_000)
})
