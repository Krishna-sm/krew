import { describe, expect, it, vi } from "vitest"
import { smoke } from "./smoke"

function statuses(byUrl: Record<string, number[]>) {
  return vi.fn<typeof fetch>(async (input) => {
    const queue = byUrl[String(input)] ?? [404]
    const status = queue.length > 1 ? queue.shift() : queue[0]
    return new Response(null, { status })
  })
}

describe("smoke", () => {
  it("checks every path on the unique url before the alias", async () => {
    const fetchImpl = statuses({})
    fetchImpl.mockResolvedValue(new Response(null, { status: 200 }))
    await smoke(
      ["https://unique.vercel.app", "https://alias.vercel.app"],
      ["/", "/iframe.html"],
      { fetchImpl, delayMs: 0, log: () => {} }
    )
    expect(fetchImpl.mock.calls.map(([url]) => String(url))).toEqual([
      "https://unique.vercel.app/",
      "https://unique.vercel.app/iframe.html",
      "https://alias.vercel.app/",
      "https://alias.vercel.app/iframe.html",
    ])
  })

  it("retries an alias that 404s until it propagates", async () => {
    const fetchImpl = statuses({ "https://alias.vercel.app/": [404, 404, 200] })
    await smoke(["https://alias.vercel.app"], ["/"], {
      fetchImpl,
      delayMs: 0,
      log: () => {},
    })
    expect(fetchImpl).toHaveBeenCalledTimes(3)
  })

  it("fails on a protected preview's redirect instead of following it", async () => {
    const fetchImpl = statuses({ "https://p.vercel.app/": [302] })
    await expect(
      smoke(["https://p.vercel.app"], ["/"], {
        fetchImpl,
        attempts: 2,
        delayMs: 0,
        log: () => {},
      })
    ).rejects.toThrow("https://p.vercel.app/ never returned 200, last: 302")
    expect(fetchImpl.mock.calls[0]?.[1]).toEqual({ redirect: "manual" })
  })
})
