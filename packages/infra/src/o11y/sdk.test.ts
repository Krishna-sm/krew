import { afterEach, describe, expect, it } from "vitest"
import { initO11y, shutdownO11y } from "./sdk"

describe("o11y SDK", () => {
  afterEach(async () => {
    await shutdownO11y()
  })

  it("initializes NodeSDK with provided options", () => {
    const sdk = initO11y({
      serviceName: "test-service",
      serviceVersion: "1.0.0",
      otlpEndpoint: "http://localhost:4318",
    })
    expect(sdk).toBeDefined()
  })
})
