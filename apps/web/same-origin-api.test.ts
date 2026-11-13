import {
  getRewrittenUrl,
  unstable_doesMiddlewareMatch,
  unstable_getResponseFromNextConfig,
} from "next/experimental/testing/server"
import { describe, expect, it } from "vitest"

import nextConfig from "./next.config"
import { config } from "./proxy"

describe("same-origin API", () => {
  it("forwards /api/* to API_INTERNAL_URL so the session cookie is set on the web origin", async () => {
    const response = await unstable_getResponseFromNextConfig({
      url: "http://localhost:3000/api/auth/get-session?x=1",
      nextConfig,
    })

    // The Next 16.4 test helper rebuilds the destination from hostname only and drops the
    // port: next/dist/experimental/testing/server/config-testing-utils.js, line 87.
    const rewritten = new URL(getRewrittenUrl(response) ?? "")
    expect(
      `${rewritten.hostname}${rewritten.pathname}${rewritten.search}`
    ).toBe("localhost/api/auth/get-session?x=1")
  })

  it.each(["/api/auth/sign-in/phone-number", "/api/designations"])(
    "keeps the proxy's login redirect off %s",
    (path) => {
      expect(
        unstable_doesMiddlewareMatch({ config, nextConfig, url: path })
      ).toBe(false)
    }
  )

  it.each(["/", "/login", "/departments/engineering"])(
    "still runs the proxy on %s",
    (path) => {
      expect(
        unstable_doesMiddlewareMatch({ config, nextConfig, url: path })
      ).toBe(true)
    }
  )
})
