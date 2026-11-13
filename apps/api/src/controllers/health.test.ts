import { describe, expect, it } from "vitest"

import { healthRoute } from "./health"

describe("GET /health", () => {
  it("returns status ok and valid ISO timestamp", async () => {
    const res = await healthRoute.request("/health")
    expect(res.status).toBe(200)

    const body = (await res.json()) as { status: string; timestamp: string }
    expect(body.status).toBe("ok")
    expect(new Date(body.timestamp).getTime()).not.toBeNaN()
  })
})
