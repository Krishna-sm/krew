import { describe, expect, it } from "vitest"

import { createInfraEnv } from "./infra"

const valid = {
  OTEL_SERVICE_VERSION: "0.0.1",
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://localhost:4318",
  OTEL_SAMPLING_RATE: "0.5",
  LOG_LEVEL: "debug",
}

describe("createInfraEnv", () => {
  it("parses a complete environment", () => {
    const env = createInfraEnv(valid)
    expect(env.OTEL_SAMPLING_RATE).toBe(0.5)
    expect(env.LOG_LEVEL).toBe("debug")
  })

  it.each(
    Object.keys(valid).filter((key) => key !== "OTEL_EXPORTER_OTLP_ENDPOINT")
  )("throws when %s is missing", (key) => {
    expect(() => createInfraEnv({ ...valid, [key]: undefined })).toThrow()
  })

  it("leaves OTEL_EXPORTER_OTLP_ENDPOINT unset when export is off", () => {
    expect(
      createInfraEnv({ ...valid, OTEL_EXPORTER_OTLP_ENDPOINT: undefined })
        .OTEL_EXPORTER_OTLP_ENDPOINT
    ).toBeUndefined()
  })

  it("accepts an absolute LOG_DIR", () => {
    expect(createInfraEnv({ ...valid, LOG_DIR: "/repo/.logs" }).LOG_DIR).toBe(
      "/repo/.logs"
    )
  })

  it("throws when LOG_DIR is relative", () => {
    expect(() => createInfraEnv({ ...valid, LOG_DIR: ".logs" })).toThrow()
  })

  it("throws when OTEL_EXPORTER_OTLP_ENDPOINT is set but not a url", () => {
    expect(() =>
      createInfraEnv({ ...valid, OTEL_EXPORTER_OTLP_ENDPOINT: "collector" })
    ).toThrow()
  })

  it.each(["-0.1", "1.1"])("throws when OTEL_SAMPLING_RATE is %s", (rate) => {
    expect(() =>
      createInfraEnv({ ...valid, OTEL_SAMPLING_RATE: rate })
    ).toThrow()
  })

  it("throws on an unknown LOG_LEVEL", () => {
    expect(() => createInfraEnv({ ...valid, LOG_LEVEL: "verbose" })).toThrow()
  })
})
