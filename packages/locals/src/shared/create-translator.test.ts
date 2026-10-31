import { describe, expect, it } from "vitest"
import { createSyncTranslator } from "./create-translator"
import type { TranslationKey } from "./types"

describe("createSyncTranslator", () => {
  const enResources = {
    auth: {
      title: "Welcome to Krew",
      actions: {
        sendOtp: "Send Code",
      },
      otp: {
        subtitle: "Code sent to {{phone}}",
        resendCountdown: "Wait {{seconds}}s",
      },
    },
    common: {
      actions: {
        save: "Save",
      },
    },
  }

  const hiResources = {
    auth: {
      title: "क्रू में आपका स्वागत है",
      // actions.sendOtp missing to test fallback
      otp: {
        subtitle: "{{phone}} पर भेजा गया कोड",
      },
    },
    common: {
      actions: {
        save: "सहेजें",
      },
    },
  }

  it("translates keys synchronously with interpolation", () => {
    const translator = createSyncTranslator({
      locale: "en",
      resources: enResources,
    })

    expect(translator.locale).toBe("en")
    expect(translator.t("auth.title")).toBe("Welcome to Krew")
    expect(translator.t("auth.actions.sendOtp")).toBe("Send Code")
    expect(
      translator.t("auth.otp.subtitle", {
        phone: "+919876543210",
      })
    ).toBe("Code sent to +919876543210")
    expect(
      translator.t("auth.otp.resendCountdown", {
        seconds: 30,
      })
    ).toBe("Wait 30s")
  })

  it("throws error immediately if namespace is not loaded", () => {
    const translator = createSyncTranslator({
      locale: "en",
      resources: { common: enResources.common },
    })

    expect(() => translator.t("auth.title")).toThrowError(
      '[locals] Namespace "auth" is not loaded for locale "en". Preload it at the route/layout level before calling t("auth.title").'
    )
  })

  it("falls back to fallbackResources when primary locale misses a key", () => {
    const translator = createSyncTranslator({
      locale: "hi",
      resources: hiResources,
      fallbackResources: enResources,
    })

    // Present in Hindi
    expect(translator.t("auth.title")).toBe("क्रू में आपका स्वागत है")
    // Missing in Hindi, falls back to English
    expect(translator.t("auth.actions.sendOtp")).toBe("Send Code")
  })

  it("interpolates parameters in fallback translations", () => {
    const hiWithoutCountdown = {
      auth: {
        title: "क्रू",
      },
    }

    const translator = createSyncTranslator({
      locale: "hi",
      resources: hiWithoutCountdown,
      fallbackResources: enResources,
    })

    expect(
      translator.t("auth.otp.resendCountdown", {
        seconds: 45,
      })
    ).toBe("Wait 45s")
  })

  it("throws strict error when key is missing in all resources", () => {
    const translator = createSyncTranslator({
      locale: "hi",
      resources: hiResources,
      fallbackResources: enResources,
    })

    expect(() =>
      translator.t("auth.otp.unknownKey" as TranslationKey)
    ).toThrowError(
      '[locals] Missing translation key "auth.otp.unknownKey" for locale "hi".'
    )
  })

  it("checks key existence with hasKey without throwing", () => {
    const translator = createSyncTranslator({
      locale: "en",
      resources: enResources,
    })

    expect(translator.hasKey("auth.title")).toBe(true)
    expect(translator.hasKey("auth.actions.sendOtp")).toBe(true)
    expect(translator.hasKey("auth.otp.subtitle")).toBe(true)
    expect(translator.hasKey("auth.nonexistent")).toBe(false)
    expect(translator.hasKey("common.actions.save")).toBe(true)
    expect(translator.hasKey("common.nonexistent")).toBe(false)
  })
})
