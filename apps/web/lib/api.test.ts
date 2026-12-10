import { ApiError } from "@krew/infra/api-error"
import { describe, expect, it, vi } from "vitest"

import { apiResponse } from "./api"
import { createApiClient } from "./api-client"

describe("web apiClient & apiResponse", () => {
  it("forwards external AbortSignal through Hono RPC to fetch", async () => {
    const fetchSpy = vi.fn(
      async (_input: RequestInfo | URL, init?: RequestInit) =>
        new Response(JSON.stringify([{ id: "1" }]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
    ) as unknown as typeof fetch

    const client = createApiClient("http://localhost:3000", {
      fetch: fetchSpy,
      timeoutMs: 5_000,
    })

    const controller = new AbortController()
    const res = await client.api.roles.$get(undefined, {
      init: { signal: controller.signal },
    })

    expect(res.ok).toBe(true)
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const callInit = (fetchSpy as unknown as ReturnType<typeof vi.fn>).mock
      .calls[0]?.[1] as RequestInit | undefined
    expect(callInit?.credentials).toBe("include")
    expect(callInit?.signal).toBeDefined()
    expect(callInit?.signal?.aborted).toBe(false)

    controller.abort()
    expect(callInit?.signal?.aborted).toBe(true)
  })

  it("aborts hung requests after timeoutMs and normalizes to Timeout ApiError", async () => {
    vi.useFakeTimers()
    try {
      const fetchSpy = vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener(
              "abort",
              () => {
                const err = new Error("Aborted")
                err.name = "AbortError"
                reject(err)
              },
              { once: true }
            )
          })
      ) as unknown as typeof fetch

      const client = createApiClient("http://localhost:3000", {
        fetch: fetchSpy,
        timeoutMs: 50,
      })

      const request = apiResponse(client.api.roles.$get(), "fetch roles")
      const assertion = expect(request).rejects.toMatchObject({
        kind: "network",
        status: 408,
        code: "TIMEOUT",
      })
      await vi.advanceTimersByTimeAsync(50)
      await assertion
    } finally {
      vi.useRealTimers()
    }
  })

  it("normalizes AbortError rejections without throwing raw DOMException", async () => {
    const abortErr = new Error("Request aborted")
    abortErr.name = "AbortError"

    await expect(
      apiResponse(Promise.reject(abortErr), "fetch roles")
    ).rejects.toSatisfy((err: unknown) => {
      return (
        err instanceof ApiError &&
        err.kind === "aborted" &&
        err.code === "ABORTED" &&
        err.name === "AbortError"
      )
    })
  })
})
