import { SMTPServer } from "smtp-server"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { createSmtpEmailSender, type SmtpConfig } from "./smtp"

interface Received {
  from: string | undefined
  to: string[]
  raw: string
}

const USER = "krew@example.com"
const PASS = "app-password"
const received: Received[] = []

const server = new SMTPServer({
  allowInsecureAuth: true,
  disabledCommands: ["STARTTLS"],
  logger: false,
  onAuth: (auth, _session, callback) => {
    if (auth.username === USER && auth.password === PASS)
      return callback(null, { user: auth.username })
    return callback(new Error("Invalid credentials"))
  },
  onData: (stream, session, callback) => {
    const chunks: Buffer[] = []
    stream.on("data", (chunk: Buffer) => chunks.push(chunk))
    stream.on("end", () => {
      received.push({
        from: session.envelope.mailFrom
          ? session.envelope.mailFrom.address
          : undefined,
        to: session.envelope.rcptTo.map((rcpt) => rcpt.address),
        raw: Buffer.concat(chunks).toString("utf8"),
      })
      callback()
    })
  },
})

let config: SmtpConfig

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.server.address()
  if (typeof address !== "object" || address === null)
    throw new Error(`test SMTP server has no TCP address: ${String(address)}`)
  config = {
    host: "127.0.0.1",
    port: address.port,
    user: USER,
    pass: PASS,
    from: `Krew <${USER}>`,
  }
})

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(resolve))
})

beforeEach(() => {
  received.length = 0
})

const otpMessage = {
  to: "asha@example.com",
  template: "otp-code",
  props: { name: "Asha", code: "482913", expiresInMinutes: 10 },
} as const

describe("createSmtpEmailSender", () => {
  it("delivers the rendered template from the configured sender", async () => {
    await createSmtpEmailSender(config).send(otpMessage)

    expect(received).toHaveLength(1)
    const [mail] = received
    expect(mail?.from).toBe(USER)
    expect(mail?.to).toEqual(["asha@example.com"])
    expect(mail?.raw).toContain("Subject: Your Krew sign-in code")
    expect(mail?.raw).toContain("Content-Type: text/plain")
    expect(mail?.raw).toContain("Content-Type: text/html")
    expect(mail?.raw).toContain("482913")
  })

  it("reuses one sender for several emails", async () => {
    const sender = createSmtpEmailSender(config)

    await sender.send(otpMessage)
    await sender.send({ ...otpMessage, to: "ravi@example.com" })

    expect(received.map((mail) => mail.to)).toEqual([
      ["asha@example.com"],
      ["ravi@example.com"],
    ])
  })

  it("throws EMAIL_SEND_FAILED when the server rejects the credentials", async () => {
    const sender = createSmtpEmailSender({ ...config, pass: "wrong" })

    await expect(sender.send(otpMessage)).rejects.toMatchObject({
      name: "DomainError",
      code: "EMAIL_SEND_FAILED",
      details: { template: "otp-code" },
    })
    expect(received).toHaveLength(0)
  })

  it("never puts the password in the error", async () => {
    const error = await createSmtpEmailSender({
      ...config,
      pass: "wrong-secret",
    })
      .send(otpMessage)
      .catch((caught: unknown) => caught)

    expect(JSON.stringify(error)).not.toContain("wrong-secret")
    expect(String(error)).not.toContain("wrong-secret")
  })
})
