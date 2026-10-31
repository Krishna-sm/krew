import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"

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
    },
    runtimeEnv,
    emptyStringAsUndefined: true,
  })
