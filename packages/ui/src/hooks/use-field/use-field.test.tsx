import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Field } from "../../components/field"
import { useField, type FieldContextValue } from "./use-field"

function capture(element: (probe: React.ReactNode) => React.ReactNode) {
  let value: FieldContextValue | null | undefined
  function Probe() {
    value = useField()
    return null
  }
  renderToString(element(<Probe />))
  return value
}

describe("useField", () => {
  it("returns null outside a Field", () => {
    expect(capture((probe) => probe)).toBeNull()
  })

  it("derives control and label ids from the Field id", () => {
    const field = capture((probe) => <Field id="email">{probe}</Field>)

    expect(field).toMatchObject({
      controlId: "email",
      labelId: "email-label",
      invalid: false,
      disabled: false,
      readOnly: false,
      required: true,
    })
  })

  it("generates a control id when the Field has none", () => {
    const field = capture((probe) => <Field>{probe}</Field>)

    expect(field?.controlId).toMatch(/-control$/)
    expect(field?.labelId).toMatch(/-label$/)
  })

  it("exposes the description id only while the field is valid", () => {
    const valid = capture((probe) => (
      <Field id="pw">
        {probe}
        <Field.Description>Use 8+ characters.</Field.Description>
        <Field.Error>Too short</Field.Error>
      </Field>
    ))
    expect(valid?.descriptionId).toBe("pw-desc")
    expect(valid?.errorId).toBeUndefined()

    const invalid = capture((probe) => (
      <Field id="pw" invalid>
        {probe}
        <Field.Description>Use 8+ characters.</Field.Description>
        <Field.Error>Too short</Field.Error>
      </Field>
    ))
    expect(invalid?.descriptionId).toBeUndefined()
    expect(invalid?.errorId).toBe("pw-error")
  })

  it("passes disabled, readOnly and required through", () => {
    const field = capture((probe) => (
      <Field disabled readOnly required={false}>
        {probe}
      </Field>
    ))

    expect(field).toMatchObject({
      disabled: true,
      readOnly: true,
      required: false,
    })
  })
})
