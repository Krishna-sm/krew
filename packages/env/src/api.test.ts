import { describe, expect, it } from "vitest"

import { createApiEnv } from "./api"

const valid = {
  PORT: "3001",
  BETTER_AUTH_SECRET: "a".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3001",
  WEB_APP_URL: "http://localhost:3000",
  CORS_ORIGINS: "http://localhost:3000, http://localhost:8081",
  OTP_CHANNEL: "email",
  SMTP_HOST: "smtp.gmail.com",
  SMTP_PORT: "465",
  SMTP_USER: "krew@gmail.com",
  SMTP_PASS: "abcd efgh ijkl mnop",
  EMAIL_FROM: "Krew <krew@gmail.com>",
}

describe("createApiEnv", () => {
  it("parses a complete environment", () => {
    const env = createApiEnv(valid)
    expect(env.PORT).toBe(3001)
    expect(env.CORS_ORIGINS).toEqual([
      "http://localhost:3000",
      "http://localhost:8081",
    ])
    expect(env.OTP_CHANNEL).toBe("email")
    expect(env.SMTP_PORT).toBe(465)
  })

  it.each(Object.keys(valid).filter((key) => key !== "PORT"))(
    "throws when %s is missing",
    (key) => {
      expect(() => createApiEnv({ ...valid, [key]: undefined })).toThrow()
    }
  )

  it("defaults PORT to 3001 when it is unset, as on Vercel", () => {
    expect(createApiEnv({ ...valid, PORT: undefined }).PORT).toBe(3001)
  })

  it("throws when BETTER_AUTH_SECRET is shorter than 32 characters", () => {
    expect(() =>
      createApiEnv({ ...valid, BETTER_AUTH_SECRET: "a".repeat(31) })
    ).toThrow()
  })

  it("throws when one CORS origin is not a url", () => {
    expect(() =>
      createApiEnv({ ...valid, CORS_ORIGINS: "http://localhost:3000,*" })
    ).toThrow()
  })

  it("throws when PORT is not a positive integer", () => {
    expect(() => createApiEnv({ ...valid, PORT: "0" })).toThrow()
  })

  it.each(["console", "sms", "email"])(
    "accepts the %s OTP channel",
    (channel) => {
      expect(createApiEnv({ ...valid, OTP_CHANNEL: channel }).OTP_CHANNEL).toBe(
        channel
      )
    }
  )

  it("throws on an unknown OTP channel", () => {
    expect(() => createApiEnv({ ...valid, OTP_CHANNEL: "whatsapp" })).toThrow()
  })

  it("throws when an SMTP setting is an empty string", () => {
    expect(() => createApiEnv({ ...valid, SMTP_PASS: "" })).toThrow()
  })

  it("throws when SMTP_PORT is not a positive integer", () => {
    expect(() => createApiEnv({ ...valid, SMTP_PORT: "smtp" })).toThrow()
  })

  it("throws when SMTP_USER is not an email address", () => {
    expect(() => createApiEnv({ ...valid, SMTP_USER: "krew" })).toThrow()
  })

  describe("Firebase App Distribution", () => {
    const serviceAccount = JSON.stringify({
      type: "service_account",
      client_email: "releases@krew-dev.iam.gserviceaccount.com",
      private_key:
        "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n",
    })
    const androidAppId = "1:568847499876:android:cc50fcd19377211e5ed571"

    it("leaves both unset when they are missing or empty", () => {
      const env = createApiEnv({ ...valid, FIREBASE_SERVICE_ACCOUNT: "" })
      expect(env.FIREBASE_SERVICE_ACCOUNT).toBeUndefined()
      expect(env.FIREBASE_ANDROID_APP_ID).toBeUndefined()
    })

    it("parses the service account and the project number from the app ID", () => {
      const env = createApiEnv({
        ...valid,
        FIREBASE_SERVICE_ACCOUNT: serviceAccount,
        FIREBASE_ANDROID_APP_ID: androidAppId,
      })
      expect(env.FIREBASE_SERVICE_ACCOUNT).toEqual({
        clientEmail: "releases@krew-dev.iam.gserviceaccount.com",
        privateKey:
          "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n",
      })
      expect(env.FIREBASE_ANDROID_APP_ID).toEqual({
        appId: androidAppId,
        projectNumber: "568847499876",
      })
    })

    it.each([
      ["a service account that is not JSON", { FIREBASE_SERVICE_ACCOUNT: "{" }],
      [
        "a service account with no private key",
        {
          FIREBASE_SERVICE_ACCOUNT: JSON.stringify({
            client_email: "releases@krew-dev.iam.gserviceaccount.com",
          }),
        },
      ],
      ["a malformed app ID", { FIREBASE_ANDROID_APP_ID: "com.krew.app" }],
    ])("throws on %s", (_, overrides) => {
      expect(() => createApiEnv({ ...valid, ...overrides })).toThrow()
    })
  })
})
