import { describe, expect, it } from "vitest"
import { createInfraEnv } from "./infra"

describe("infra env schema", () => {
  it("uses sensible defaults when empty", () => {
    const env = createInfraEnv({})
    expect(env.OTEL_SERVICE_NAME).toBe("krew")
    expect(env.OTEL_EXPORTER_OTLP_ENDPOINT).toBe("http://localhost:4318")
    expect(env.LOG_LEVEL).toBe("info")
  })

  it("accepts valid custom values", () => {
    const env = createInfraEnv({
      OTEL_SERVICE_NAME: "krew-api",
      OTEL_EXPORTER_OTLP_ENDPOINT: "http://otel-collector:4318",
      LOG_LEVEL: "debug",
    })
    expect(env.OTEL_SERVICE_NAME).toBe("krew-api")
    expect(env.LOG_LEVEL).toBe("debug")
  })

  it("fails on invalid log level", () => {
    expect(() =>
      createInfraEnv({
        LOG_LEVEL: "verbose",
      })
    ).toThrow()
  })
})
