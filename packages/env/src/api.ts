import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

const ANDROID_APP_ID = /^1:(\d+):android:[0-9a-f]+$/

const firebaseServiceAccount = z
  .string()
  .transform((raw, ctx) => {
    try {
      const parsed: unknown = JSON.parse(raw)
      return parsed
    } catch {
      ctx.addIssue({ code: "custom", message: "is not valid JSON" })
      return z.NEVER
    }
  })
  .pipe(
    z.object({
      client_email: z.email(),
      private_key: z.string().startsWith("-----BEGIN PRIVATE KEY-----"),
    })
  )
  .transform((account) => ({
    clientEmail: account.client_email,
    privateKey: account.private_key,
  }))

const firebaseAndroidAppId = z.string().transform((appId, ctx) => {
  const projectNumber = ANDROID_APP_ID.exec(appId)?.[1]
  if (!projectNumber) {
    ctx.addIssue({
      code: "custom",
      message: "must look like 1:<project number>:android:<hex>",
    })
    return z.NEVER
  }
  return { appId, projectNumber }
})

export const createApiEnv = (runtimeEnv: Record<string, string | undefined>) =>
  createEnv({
    server: {
      PORT: z.coerce.number().int().positive().default(3001),
      BETTER_AUTH_SECRET: z.string().min(32),
      BETTER_AUTH_URL: z.url(),
      WEB_APP_URL: z.url(),
      CORS_ORIGINS: z
        .string()
        .transform((value) => value.split(",").map((origin) => origin.trim()))
        .pipe(z.array(z.url()).min(1)),
      OTP_CHANNEL: z.enum(["console", "sms", "email"]),
      SMTP_HOST: z.string().min(1),
      SMTP_PORT: z.coerce.number().int().positive(),
      SMTP_USER: z.email(),
      SMTP_PASS: z.string().min(1),
      EMAIL_FROM: z.string().min(1),
      FIREBASE_SERVICE_ACCOUNT: firebaseServiceAccount.optional(),
      FIREBASE_ANDROID_APP_ID: firebaseAndroidAppId.optional(),
    },
    runtimeEnv,
    emptyStringAsUndefined: true,
  })

export type ApiEnv = ReturnType<typeof createApiEnv>
