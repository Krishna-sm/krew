import type { Database } from "@krew/db"
import type { EmailSender } from "@krew/email"
import { NotFoundError } from "@krew/infra/errors"

import { findActiveUserByPhone } from "./active-user"
import { OTP } from "./auth"

export interface OtpMessage {
  phoneNumber: string
  code: string
}

export interface OtpSender {
  send: (message: OtpMessage) => Promise<void>
}

export const consoleOtpSender: OtpSender = {
  // stdout, not the pino logger: that logger also exports to OTEL, and the code
  // must never reach telemetry (#23).
  send: async ({ phoneNumber, code }) => {
    process.stdout.write(`[Phone OTP] ${phoneNumber}: ${code}\n`)
  },
}

export function createEmailOtpSender(
  db: Database,
  emailSender: EmailSender
): OtpSender {
  return {
    send: async ({ phoneNumber, code }) => {
      const recipient = await findActiveUserByPhone(db, phoneNumber)
      if (!recipient)
        throw new NotFoundError(
          "NO_ACCOUNT_FOR_PHONE",
          "No active user to email the sign-in code to",
          { phoneNumber }
        )

      await emailSender.send({
        to: recipient.email,
        template: "otp-code",
        props: {
          name: recipient.name,
          code,
          expiresInMinutes: OTP.expiresInSeconds / 60,
        },
      })
    },
  }
}
