import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Field } from "../../components/field"
import { InputOTPGroup } from "../../components/otp-input"
import {
  useInputOTPGroup,
  type InputOTPGroupContextValue,
} from "./use-input-otp-group"

function capture(element: (probe: React.ReactNode) => React.ReactNode) {
  let value: InputOTPGroupContextValue | null | undefined
  function Probe() {
    value = useInputOTPGroup()
    return null
  }
  renderToString(element(<Probe />))
  return value
}

describe("useInputOTPGroup", () => {
  it("returns null outside an InputOTPGroup", () => {
    expect(capture((probe) => probe)).toBeNull()
  })

  it("defaults to a numeric, enabled group", () => {
    expect(
      capture((probe) => <InputOTPGroup length={4}>{probe}</InputOTPGroup>)
    ).toEqual({
      invalid: false,
      disabled: false,
      readOnly: false,
      autoFocus: false,
      type: "number",
    })
  })

  it("uses the group's own props", () => {
    expect(
      capture((probe) => (
        <InputOTPGroup length={4} type="text" invalid readOnly autoFocus>
          {probe}
        </InputOTPGroup>
      ))
    ).toEqual({
      invalid: true,
      disabled: false,
      readOnly: true,
      autoFocus: true,
      type: "text",
    })
  })

  it("inherits invalid, disabled and readOnly from the surrounding Field", () => {
    expect(
      capture((probe) => (
        <Field invalid disabled readOnly>
          <InputOTPGroup length={4}>{probe}</InputOTPGroup>
        </Field>
      ))
    ).toMatchObject({ invalid: true, disabled: true, readOnly: true })
  })

  it("lets the group override the Field", () => {
    expect(
      capture((probe) => (
        <Field invalid disabled>
          <InputOTPGroup length={4} invalid={false} disabled={false}>
            {probe}
          </InputOTPGroup>
        </Field>
      ))
    ).toMatchObject({ invalid: false, disabled: false })
  })
})
