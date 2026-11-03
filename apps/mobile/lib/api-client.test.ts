import { describe, expect, it } from "vitest"
import { apiClient, createApiClient } from "./api-client"

describe("mobile apiClient", () => {
  it("creates a client instance with api routes", () => {
    expect(apiClient).toBeDefined()
    expect(apiClient.api).toBeDefined()
    expect(typeof apiClient.api.me.$get).toBe("function")
  })

  it("can create a client with custom baseUrl", () => {
    const custom = createApiClient("http://localhost:9999")
    expect(custom).toBeDefined()
    expect(typeof custom.api.me.$get).toBe("function")
  })
})
