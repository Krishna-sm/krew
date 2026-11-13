import { trace } from "@opentelemetry/api"
import { afterEach, describe, expect, it, vi } from "vitest"

import { register } from "./instrumentation"

const infra = {
  OTEL_SERVICE_VERSION: "0.0.0-test",
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://127.0.0.1:9",
  OTEL_SAMPLING_RATE: "1",
  LOG_LEVEL: "error",
}

afterEach(() => {
  vi.unstubAllEnvs()
  trace.disable()
})

const stubEnv = (env: Record<string, string>) => {
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
}

describe("register", () => {
  it("does not start telemetry outside the nodejs runtime", async () => {
    stubEnv({ NEXT_RUNTIME: "edge" })
    await register()
    expect(
      trace.getTracer("probe").startSpan("probe").spanContext().traceFlags
    ).toBe(0)
  })

  it("throws when infra env is incomplete", async () => {
    stubEnv({
      NEXT_RUNTIME: "nodejs",
      ...infra,
      OTEL_SERVICE_VERSION: "",
    })
    await expect(register()).rejects.toThrow()
  }, 15000)

  it("starts a sampling tracer in the nodejs runtime", async () => {
    stubEnv({ NEXT_RUNTIME: "nodejs", ...infra })
    await register()
    expect(
      trace.getTracer("probe").startSpan("probe").spanContext().traceFlags
    ).toBe(1)
  })
})
