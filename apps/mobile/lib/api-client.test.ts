import { ApiError } from "@krew/infra/api-error"
import { describe, expect, it, vi } from "vitest"

vi.mock("./auth-client", () => ({
  authClient: {
    getCookie: vi.fn().mockResolvedValue("better-auth.session_token=abc"),
  },
}))

import { apiResponse, createApiClient } from "./api-client"

describe("mobile apiClient & apiResponse", () => {
  it("forwards external AbortSignal and auth cookie through Hono RPC to fetch", async () => {
    const fetchSpy = vi.fn(
      async () =>
        new Response(JSON.stringify([{ id: "1" }]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
    ) as unknown as typeof fetch

    const client = createApiClient("http://localhost:3001", {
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
    const headers = new Headers(callInit?.headers)
    expect(headers.get("Cookie")).toBe("better-auth.session_token=abc")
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

      const client = createApiClient("http://localhost:3001", {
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

  it("normalizes AbortError and non-OK responses in apiResponse", async () => {
    const abortErr = new Error("Aborted")
    abortErr.name = "AbortError"

    await expect(
      apiResponse(Promise.reject(abortErr), "fetch roles")
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof ApiError &&
        err.kind === "aborted" &&
        err.code === "ABORTED"
    )

    await expect(
      apiResponse(
        Promise.resolve({
          ok: false,
          status: 404,
          json: async () => ({ code: "NOT_FOUND", message: "Missing" }),
        }),
        "fetch role"
      )
    ).rejects.toMatchObject({
      kind: "not_found",
      status: 404,
      code: "NOT_FOUND",
      message: "Missing",
    })
  })
})
