import { expo } from "@better-auth/expo"
import type { Database } from "@krew/db"
import { account, ROLES, session, user, verification } from "@krew/db/schema"
import { isValidE164 } from "@krew/infra/phoneNumber"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { phoneNumber } from "better-auth/plugins"
import { and, eq, isNull } from "drizzle-orm"
import type { OtpSender } from "./otp-sender"

export const OTP = {
  length: 6,
  expiresInSeconds: 600,
  allowedAttempts: 3,
} as const

const PHONE_OTP_PATHS = new Set([
  "/phone-number/send-otp",
  "/phone-number/verify",
])

async function assertExistingUserForPhone(
  db: Database,
  path: string,
  body: unknown
): Promise<void> {
  if (!PHONE_OTP_PATHS.has(path)) return
  if (typeof body !== "object" || body === null || !("phoneNumber" in body))
    return
  if (typeof body.phoneNumber !== "string") return

  const [row] = await db
    .select({ id: user.id })
    .from(user)
    .where(
      and(
        eq(user.phoneNumber, body.phoneNumber.trim()),
        isNull(user.archivedAt)
      )
    )
    .limit(1)

  if (!row) {
    throw new APIError("BAD_REQUEST", {
      code: "NO_ACCOUNT_FOR_PHONE",
      message: "No account found for this phone number.",
    })
  }
}

export interface CreateAuthOptions {
  secret: string
  baseURL: string
  trustedOrigins: string[]
  otpSender: OtpSender
}

export function createAuth(db: Database, options: CreateAuthOptions) {
  return betterAuth({
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: [...options.trustedOrigins, "krew://", "exp://"],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    user: {
      additionalFields: {
        role: { type: [...ROLES], required: false, input: false },
      },
    },
    advanced: {
      database: { generateId: "uuid" },
    },
    rateLimit: {
      customRules: {
        "/get-session": false,
        "/phone-number/send-otp": { window: 600, max: 3 },
        "/phone-number/verify": { window: 600, max: 5 },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        await assertExistingUserForPhone(db, ctx.path, ctx.body)
      }),
    },
    emailAndPassword: { enabled: false },
    disabledPaths: [
      "/sign-up/email",
      "/sign-in/email",
      "/request-password-reset",
      "/reset-password",
      "/sign-in/phone-number",
      "/phone-number/request-password-reset",
      "/phone-number/reset-password",
    ],
    plugins: [
      expo(),
      phoneNumber({
        sendOTP: options.otpSender.send,
        phoneNumberValidator: isValidE164,
        otpLength: OTP.length,
        expiresIn: OTP.expiresInSeconds,
        allowedAttempts: OTP.allowedAttempts,
      }),
    ],
  })
}

export type Auth = ReturnType<typeof createAuth>
