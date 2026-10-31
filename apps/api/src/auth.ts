import type { Database } from "@krew/db"
import { createSmtpEmailSender } from "@krew/email/smtp"
import type { createApiEnv } from "@krew/env/api"
import {
  consoleOtpSender,
  createAuth,
  createEmailOtpSender,
  type OtpSender,
} from "@krew/feature-auth/server"

type ApiEnv = ReturnType<typeof createApiEnv>

const createOtpSender = (db: Database, env: ApiEnv): OtpSender => {
  switch (env.OTP_CHANNEL) {
    case "console":
      return consoleOtpSender
    case "email":
      return createEmailOtpSender(
        db,
        createSmtpEmailSender({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
          from: env.EMAIL_FROM,
        })
      )
    case "sms":
      throw new Error(
        "OTP_CHANNEL=sms has no SMS provider yet; use console or email"
      )
  }
}

export const createApiAuth = (db: Database, env: ApiEnv) =>
  createAuth(db, {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.CORS_ORIGINS,
    otpSender: createOtpSender(db, env),
  })
