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
