import { DomainError } from "@krew/infra/errors"
import { createTransport } from "nodemailer"

import { renderEmail } from "./templates"
import type { EmailSender } from "./types"

export interface SmtpConfig {
  host: string
  port: number
  user: string
  pass: string
  from: string
}

export function createSmtpEmailSender(config: SmtpConfig): EmailSender {
  const transport = createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.user, pass: config.pass },
  })

  return {
    send: async ({ to, template, props }) => {
      const { subject, html, text } = await renderEmail(template, props)
      try {
        await transport.sendMail({ from: config.from, to, subject, html, text })
      } catch (error) {
        throw new DomainError(
          "EMAIL_SEND_FAILED",
          `SMTP ${config.host}:${config.port} did not accept the ${template} email`,
          {
            template,
            reason: error instanceof Error ? error.message : String(error),
          }
        )
      }
    },
  }
}
