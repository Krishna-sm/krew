import { describe, expect, it } from "vitest"

import { renderEmail } from "./templates"

const props = { name: "Asha Rao", code: "482913", expiresInMinutes: 10 }

describe("renderEmail otp-code", () => {
  it("has a subject that does not leak the code", async () => {
    const { subject } = await renderEmail("otp-code", props)

    expect(subject).toBe("Your Krew sign-in code")
    expect(subject).not.toContain(props.code)
  })

  it("renders the name, code and expiry into the html", async () => {
    const { html } = await renderEmail("otp-code", props)

    expect(html).toMatch(/^<!DOCTYPE html/)
    expect(html).toContain("Asha Rao")
    expect(html).toContain("482913")
    expect(html).toContain("10<!-- --> minutes")
  })

  it("renders a plain-text part with the code and expiry", async () => {
    const { text } = await renderEmail("otp-code", props)

    expect(text).toContain("482913")
    expect(text).toContain("expires in 10 minutes")
    expect(text).not.toContain("<")
  })

  it("escapes markup in the recipient name", async () => {
    const { html } = await renderEmail("otp-code", {
      ...props,
      name: '<img src=x onerror="alert(1)">',
    })

    expect(html).not.toContain("<img src=x")
    expect(html).toContain("&lt;img src=x")
  })
})
