import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Input, InputGroup } from "../input"
import { Field } from "./field"

describe("Field (Web)", () => {
  it("binds label htmlFor to control id by default", () => {
    const html = renderToString(
      <Field id="user-email">
        <Field.Label>Work Email</Field.Label>
        <Input placeholder="you@company.com" />
      </Field>
    )

    expect(html).toContain('for="user-email"')
    expect(html).toContain('id="user-email"')
    expect(html).toContain("Work Email")
  })

  it("auto-generates unique id using useId when no explicit id is provided", () => {
    const html = renderToString(
      <Field>
        <Field.Label>Full Name</Field.Label>
        <Input />
      </Field>
    )

    expect(html).toMatch(/for=".*-control"/)
    expect(html).toMatch(/id=".*-control"/)
  })

  it("manages aria-describedby for description and hides description when invalid", () => {
    const htmlValid = renderToString(
      <Field id="test-field">
        <Field.Label>Password</Field.Label>
        <Input type="password" />
        <Field.Description>Must be 8+ characters.</Field.Description>
        <Field.Error>Password too short</Field.Error>
      </Field>
    )

    // Not invalid: description is shown, error is not
    expect(htmlValid).toContain('aria-describedby="test-field-desc"')
    expect(htmlValid).toContain('id="test-field-desc"')
    expect(htmlValid).toContain("Must be 8+ characters.")
    expect(htmlValid).not.toContain("Password too short")
    expect(htmlValid).not.toContain('aria-invalid="true"')

    // Invalid: description is hidden, error is shown with warning icon
    const htmlInvalid = renderToString(
      <Field id="test-field" invalid>
        <Field.Label>Password</Field.Label>
        <Input type="password" />
        <Field.Description>Must be 8+ characters.</Field.Description>
        <Field.Error>Password too short</Field.Error>
      </Field>
    )

    expect(htmlInvalid).toContain('aria-describedby="test-field-error"')
    expect(htmlInvalid).toContain('aria-invalid="true"')
    expect(htmlInvalid).toContain('id="test-field-error"')
    expect(htmlInvalid).toContain("Password too short")
    expect(htmlInvalid).toContain("lucide-circle-alert")
    expect(htmlInvalid).not.toContain("Must be 8+ characters.")
  })

  it("renders nothing when Field.Error children is empty or undefined", () => {
    const html = renderToString(
      <Field invalid>
        <Field.Label>Note</Field.Label>
        <Input />
        <Field.Error>{undefined}</Field.Error>
      </Field>
    )

    expect(html).not.toContain("lucide-circle-alert")
    expect(html).not.toContain("text-status-rejected")
  })

  it("applies role='alert' when announce prop is set on Field.Error", () => {
    const html = renderToString(
      <Field invalid>
        <Field.Label>Email</Field.Label>
        <Input />
        <Field.Error announce>Invalid email format</Field.Error>
      </Field>
    )

    expect(html).toContain('role="alert"')
    expect(html).toContain("Invalid email format")
  })

  it("handles optional indicator based on field required state or explicit optional prop", () => {
    // Default required: true → no "(optional)"
    const htmlRequired = renderToString(
      <Field>
        <Field.Label>Company</Field.Label>
        <Input />
      </Field>
    )
    expect(htmlRequired).not.toContain("(optional)")
    expect(htmlRequired).toContain('aria-required="true"')

    // Field required: false → shows "(optional)"
    const htmlOptionalField = renderToString(
      <Field required={false}>
        <Field.Label>Alternate Phone</Field.Label>
        <Input />
      </Field>
    )
    expect(htmlOptionalField).toContain("(optional)")
    expect(htmlOptionalField).not.toContain('aria-required="true"')

    // Explicit optional prop on Field.Label overrides
    const htmlExplicitOptional = renderToString(
      <Field>
        <Field.Label optional>Notes</Field.Label>
        <Input />
      </Field>
    )
    expect(htmlExplicitOptional).toContain("(optional)")

    // Explicit required prop on Field.Label renders red asterisk
    const htmlExplicitRequired = renderToString(
      <Field>
        <Field.Label required>Required Name</Field.Label>
        <Input />
      </Field>
    )
    expect(htmlExplicitRequired).toContain("text-status-rejected")
    expect(htmlExplicitRequired).toContain("*")
  })

  it("propagates disabled and readOnly states to child controls", () => {
    const htmlDisabled = renderToString(
      <Field disabled>
        <Field.Label>Employee Code</Field.Label>
        <Input value="EMP-100" />
      </Field>
    )
    expect(htmlDisabled).toContain("disabled")
    expect(htmlDisabled).toContain('data-disabled="true"')
    expect(htmlDisabled).toContain("cursor-not-allowed")

    const htmlReadOnly = renderToString(
      <Field readOnly>
        <Field.Label>Department</Field.Label>
        <Input value="Engineering" />
      </Field>
    )
    expect(htmlReadOnly).toContain("readonly")
    expect(htmlReadOnly).toContain('data-readonly="true"')
    expect(htmlReadOnly).toContain('aria-readonly="true"')
  })

  it("allows control props to override Field context", () => {
    const html = renderToString(
      <Field disabled={false}>
        <Field.Label>Locked Key</Field.Label>
        <InputGroup disabled>
          <InputGroup.Input />
        </InputGroup>
      </Field>
    )

    expect(html).toContain("disabled")
    expect(html).toContain('data-disabled="true"')
  })
})
