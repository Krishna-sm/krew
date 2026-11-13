import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Field } from "../field"
import { InputOTPGroup, InputOTPSlot } from "./otp-input"

describe("InputOTPGroup & InputOTPSlot (Web)", () => {
  it("renders 6 slots with correct dimensions and tokens", () => {
    const html = renderToString(
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    )

    expect(html).toContain('role="group"')
    expect(html).toContain("h-14")
    expect(html).toContain("w-12")
    expect(html).toContain("rounded-button")
    expect(html).toContain("border-border")
    expect(html).toContain("bg-surface")
    expect(html).toContain("text-heading-20")
    expect(html).toContain("tabular-nums")
    expect(html).toContain('aria-label="Digit 2"')
    expect(html).toContain('aria-label="Digit 6"')
  })

  it("sets numeric inputMode by default and text inputMode when type='text'", () => {
    const numericHtml = renderToString(
      <InputOTPGroup type="number">
        <InputOTPSlot />
      </InputOTPGroup>
    )
    expect(numericHtml).toContain('inputMode="numeric"')

    const textHtml = renderToString(
      <InputOTPGroup type="text">
        <InputOTPSlot />
      </InputOTPGroup>
    )
    expect(textHtml).toContain('inputMode="text"')
  })

  it("applies invalid styles and shake class when invalid is true", () => {
    const html = renderToString(
      <InputOTPGroup invalid>
        <InputOTPSlot />
      </InputOTPGroup>
    )

    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain("otp-shake")
    expect(html).toContain("border-status-rejected")
    expect(html).toContain("bg-status-rejected-bg")
  })

  it("applies disabled styles and attributes when disabled is true", () => {
    const html = renderToString(
      <InputOTPGroup disabled>
        <InputOTPSlot />
      </InputOTPGroup>
    )

    expect(html).toContain("disabled")
    expect(html).toContain("opacity-50")
  })

  it("inherits invalid and disabled state from parent Field context", () => {
    const html = renderToString(
      <Field invalid disabled>
        <Field.Label>Verification Code</Field.Label>
        <InputOTPGroup>
          <InputOTPSlot />
        </InputOTPGroup>
        <Field.Error>Invalid code</Field.Error>
      </Field>
    )

    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain("border-status-rejected")
    expect(html).toContain("opacity-50")
  })

  it("renders controlled value into inputs", () => {
    const html = renderToString(
      <InputOTPGroup value="123456">
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
        <InputOTPSlot />
      </InputOTPGroup>
    )

    expect(html).toContain('value="1"')
    expect(html).toContain('value="2"')
    expect(html).toContain('value="6"')
  })
})
