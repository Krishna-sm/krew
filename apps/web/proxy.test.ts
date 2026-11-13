import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { checkSession, proxy } from "./proxy"

function createRequest(path: string, cookies: Record<string, string> = {}) {
  const url = `http://localhost:3000${path}`
  const cookieHeader = Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ")

  return new NextRequest(new URL(url), {
    headers: cookieHeader ? { cookie: cookieHeader } : {},
  })
}

describe("checkSession", () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
    vi.restoreAllMocks()
  })

  it("returns false immediately when no session cookie is present", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch")
    const req = createRequest("/")
    const result = await checkSession(req)

    expect(result).toBe(false)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("returns true when cookie is present and no apiUrl is configured", async () => {
    delete process.env.API_INTERNAL_URL
    delete process.env.NEXT_PUBLIC_API_URL

    const req = createRequest("/", {
      "better-auth.session_token": "valid-token",
    })
    const result = await checkSession(req)

    expect(result).toBe(true)
  })

  it("calls get-session and returns true when session is valid", async () => {
    process.env.API_INTERNAL_URL = "http://localhost:3001"

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        session: { id: "s1" },
        user: { id: "u1" },
      }),
    } as Response)

    const req = createRequest("/", {
      "better-auth.session_token": "valid-token",
    })
    const result = await checkSession(req)

    expect(result).toBe(true)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost:3001/api/auth/get-session",
      expect.objectContaining({
        headers: { cookie: "better-auth.session_token=valid-token" },
      })
    )
  })

  it("returns false when session endpoint returns null session", async () => {
    process.env.API_INTERNAL_URL = "http://localhost:3001"

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => null,
    } as Response)

    const req = createRequest("/", {
      "better-auth.session_token": "expired-token",
    })
    const result = await checkSession(req)

    expect(result).toBe(false)
  })

  it("returns false when session endpoint returns non-ok response", async () => {
    process.env.API_INTERNAL_URL = "http://localhost:3001"

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 401,
    } as Response)

    const req = createRequest("/", {
      "better-auth.session_token": "invalid-token",
    })
    const result = await checkSession(req)

    expect(result).toBe(false)
  })
})

describe("proxy route protection", () => {
  beforeEach(() => {
    delete process.env.API_INTERNAL_URL
    delete process.env.NEXT_PUBLIC_API_URL
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("redirects unauthenticated user from protected route to /login", async () => {
    const req = createRequest("/")
    const response = await proxy(req)

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("http://localhost:3000/login")
  })

  it("allows unauthenticated user to access /login", async () => {
    const req = createRequest("/login")
    const response = await proxy(req)

    expect(response.status).toBe(200)
    expect(response.headers.get("location")).toBeNull()
  })

  it("allows unauthenticated user to access /verify-otp", async () => {
    const req = createRequest("/verify-otp")
    const response = await proxy(req)

    expect(response.status).toBe(200)
    expect(response.headers.get("location")).toBeNull()
  })

  it("redirects authenticated user from /login to /", async () => {
    const req = createRequest("/login", {
      "better-auth.session_token": "valid-token",
    })
    const response = await proxy(req)

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("http://localhost:3000/")
  })

  it("redirects authenticated user from /verify-otp to /", async () => {
    const req = createRequest("/verify-otp", {
      "better-auth.session_token": "valid-token",
    })
    const response = await proxy(req)

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("http://localhost:3000/")
  })

  it("allows authenticated user to access protected route /", async () => {
    const req = createRequest("/", {
      "better-auth.session_token": "valid-token",
    })
    const response = await proxy(req)

    expect(response.status).toBe(200)
    expect(response.headers.get("location")).toBeNull()
  })
})
