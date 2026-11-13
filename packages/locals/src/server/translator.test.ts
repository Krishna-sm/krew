import { describe, expect, it } from "vitest"

import { createTranslator } from "./create-translator"
import { getResources } from "./get-resources"

describe("createTranslator (Server)", () => {
  it("creates an isolated translator for English", async () => {
    const translator = await createTranslator({
      locale: "en",
      namespaces: ["common", "auth"],
    })

    expect(translator.locale).toBe("en")
    expect(translator.t("auth.title")).toBe("Welcome to Krew")
    expect(translator.t("common.actions.save")).toBe("Save")
    expect(translator.hasKey("auth.title")).toBe(true)
  })

  it("creates an isolated translator for Hindi with English fallback", async () => {
    const translator = await createTranslator({
      locale: "hi",
      namespaces: ["common", "auth"],
    })

    expect(translator.locale).toBe("hi")
    expect(translator.t("auth.title")).toBe("क्रू में आपका स्वागत है")
    expect(translator.t("common.actions.save")).toBe("सहेजें")
  })

  it("respects includeFallback: false option", async () => {
    const translator = await createTranslator({
      locale: "hi",
      namespaces: ["common"],
      includeFallback: false,
    })

    expect(translator.locale).toBe("hi")
    expect(translator.t("common.actions.save")).toBe("सहेजें")
  })
})

describe("getResources (RSC Preload)", () => {
  it("preloads resources without fallback when locale is defaultLocale", async () => {
    const payload = await getResources({
      locale: "en",
      namespaces: ["common", "auth"],
    })

    expect(payload.locale).toBe("en")
    expect(payload.resources.common).toBeDefined()
    expect(payload.resources.auth).toBeDefined()
    expect(payload.fallbackResources).toBeUndefined()
  })

  it("preloads resources with fallback when locale is non-default", async () => {
    const payload = await getResources({
      locale: "hi",
      namespaces: ["common", "auth"],
    })

    expect(payload.locale).toBe("hi")
    expect(payload.resources.common).toBeDefined()
    expect(payload.resources.auth).toBeDefined()
    expect(payload.fallbackResources?.common).toBeDefined()
    expect(payload.fallbackResources?.auth).toBeDefined()
  })
})
