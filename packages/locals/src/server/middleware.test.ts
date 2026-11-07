import { Hono } from "hono"
import { describe, expect, it } from "vitest"
import {
  getLocals,
  honoLocalsMiddleware,
  type LocalsVariables,
} from "./middleware"

describe("Hono Middleware & Concurrency", () => {
  type AppEnv = {
    Variables: LocalsVariables
  }

  const app = new Hono<AppEnv>()

  app.use(
    "*",
    honoLocalsMiddleware({
      namespaces: ["common", "auth"],
    })
  )

  app.get("/auth/info", (c) => {
    const { t, locale } = getLocals(c)
    return c.json({
      locale,
      title: t("auth.title"),
      action: t("common.actions.sendCode"),
    })
  })

  it("serves localized responses based on custom header", async () => {
    const resEn = await app.request("/auth/info", {
      headers: { "x-krew-locale": "en" },
    })
    const dataEn = (await resEn.json()) as {
      locale: string
      title: string
      action: string
    }
    expect(dataEn.locale).toBe("en")
    expect(dataEn.title).toBe("Welcome to Krew")
    expect(dataEn.action).toBe("Send code")

    const resHi = await app.request("/auth/info", {
      headers: { "x-krew-locale": "hi" },
    })
    const dataHi = (await resHi.json()) as {
      locale: string
      title: string
      action: string
    }
    expect(dataHi.locale).toBe("hi")
    expect(dataHi.title).toBe("क्रू में आपका स्वागत है")
    expect(dataHi.action).toBe("कोड भेजें")
  })

  it("resolves from accept-language when custom header is omitted", async () => {
    const res = await app.request("/auth/info", {
      headers: { "accept-language": "hi,en;q=0.8" },
    })
    const data = (await res.json()) as { locale: string; title: string }
    expect(data.locale).toBe("hi")
    expect(data.title).toBe("क्रू में आपका स्वागत है")
  })

  it("supports custom header name configuration", async () => {
    const customApp = new Hono<AppEnv>()
    customApp.use(
      "*",
      honoLocalsMiddleware({
        namespaces: ["common"],
        headerName: "x-custom-lang",
      })
    )
    customApp.get("/status", (c) => {
      const { t } = getLocals(c)
      return c.json({ save: t("common.actions.save") })
    })

    const res = await customApp.request("/status", {
      headers: { "x-custom-lang": "hi" },
    })
    const data = (await res.json()) as { save: string }
    expect(data.save).toBe("सहेजें")
  })

  it("handles 100 concurrent requests without cross-contamination", async () => {
    const requests = Array.from({ length: 100 }, async (_, i) => {
      const isHindi = i % 2 === 0
      const headerLocale = isHindi ? "hi" : "en"
      const expectedTitle = isHindi
        ? "क्रू में आपका स्वागत है"
        : "Welcome to Krew"

      const res = await app.request("/auth/info", {
        headers: { "x-krew-locale": headerLocale },
      })
      const body = (await res.json()) as { locale: string; title: string }
      expect(body.locale).toBe(headerLocale)
      expect(body.title).toBe(expectedTitle)
    })

    await Promise.all(requests)
  })
})
