import type { Database } from "@krew/db"
import type { createApiEnv } from "@krew/env/api"
import { consoleOtpSender, createAuth } from "@krew/feature-auth/server"

export const createApiAuth = (
  db: Database,
  env: ReturnType<typeof createApiEnv>
) =>
  createAuth(db, {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.CORS_ORIGINS,
    otpSender: consoleOtpSender,
  })
