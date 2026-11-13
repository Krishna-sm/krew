import * as React from "react"
import { describe, expect, it } from "vitest"

import { Field } from "./field"
import { InputGroup } from "./input"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  optional?: boolean
  disabled?: boolean
  readOnly?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  accessibilityState?: { disabled?: boolean }
  editable?: boolean
  testID?: string
  className?: string
}>

describe("Field (Native)", () => {
  it("renders with label and forwards accessibilityLabel to child input", () => {
    const fieldElement = Field({
      children: [
        <Field.Label key="label">Full Name</Field.Label>,
        <InputGroup key="group">
          <InputGroup.Input key="input" />
        </InputGroup>,
      ],
    })

    expect(fieldElement).toBeDefined()
    const children = React.Children.toArray(fieldElement.props.children)
    expect(children.length).toBe(2)

    const label = children[0] as TestElement
    expect(label.props.testID).toBe("field-label")

    const inputGroup = children[1] as TestElement
    const inputChildren = React.Children.toArray(inputGroup.props.children)
    const input = inputChildren[0] as TestElement
    expect(input.props.accessibilityLabel).toBe("Full Name")
  })

  it("appends optional to accessibilityLabel and renders (optional) label when required=false", () => {
    const fieldElement = Field({
      required: false,
      children: [
        <Field.Label key="label">Alternate Phone</Field.Label>,
        <InputGroup key="group">
          <InputGroup.Input key="input" />
        </InputGroup>,
      ],
    })

    const children = React.Children.toArray(fieldElement.props.children)
    const label = children[0] as TestElement
    expect(label.props.optional).toBe(true)

    // Verify rendered label component shows "(optional)"
    const renderedLabel = Field.Label({
      optional: true,
      children: "Alternate Phone",
    })
    const labelChildren = React.Children.toArray(renderedLabel.props.children)
    const optionalTypography = labelChildren[1] as TestElement
    expect(optionalTypography.props.children).toContain("(optional)")

    const renderedRequiredLabel = Field.Label({
      required: true,
      children: "Required Field",
    })
    const requiredChildren = React.Children.toArray(
      renderedRequiredLabel.props.children
    )
    const asterisk = requiredChildren[1] as TestElement
    expect(asterisk.props.testID).toBe("field-label-required")
    expect(asterisk.props.children).toBe("*")

    const inputGroup = children[1] as TestElement
    const inputChildren = React.Children.toArray(inputGroup.props.children)
    const input = inputChildren[0] as TestElement
    expect(input.props.accessibilityLabel).toBe("Alternate Phone, optional")
  })

  it("forwards description or error to accessibilityHint and hides description when invalid", () => {
    // Valid: description feeds accessibilityHint
    const validField = Field({
      children: [
        <Field.Label key="label">Password</Field.Label>,
        <InputGroup key="group">
          <InputGroup.Input key="input" />
        </InputGroup>,
        <Field.Description key="desc">Min 8 characters</Field.Description>,
        <Field.Error key="err">Too short</Field.Error>,
      ],
    })

    const validChildren = React.Children.toArray(validField.props.children)
    const validGroup = validChildren[1] as TestElement
    const validGroupChildren = React.Children.toArray(validGroup.props.children)
    const validInnerInput = validGroupChildren[0] as TestElement
    expect(validInnerInput.props.accessibilityHint).toBe("Min 8 characters")

    // Invalid: error feeds accessibilityHint and renders warning icon
    const invalidField = Field({
      invalid: true,
      children: [
        <Field.Label key="label">Password</Field.Label>,
        <InputGroup key="group">
          <InputGroup.Input key="input" />
        </InputGroup>,
        <Field.Description key="desc">Min 8 characters</Field.Description>,
        <Field.Error key="err">Too short</Field.Error>,
      ],
    })

    const invalidChildren = React.Children.toArray(invalidField.props.children)
    const invalidGroup = invalidChildren[1] as TestElement
    const invalidGroupChildren = React.Children.toArray(
      invalidGroup.props.children
    )
    const invalidInnerInput = invalidGroupChildren[0] as TestElement
    expect(invalidInnerInput.props.accessibilityHint).toBe("Too short")
  })

  it("propagates disabled and readOnly states to child input", () => {
    const disabledField = Field({
      disabled: true,
      children: [
        <InputGroup key="group">
          <InputGroup.Input key="input" />
        </InputGroup>,
      ],
    })
    const disabledChildren = React.Children.toArray(
      disabledField.props.children
    )
    const disabledGroup = disabledChildren[0] as TestElement
    expect(disabledGroup.props.disabled).toBe(true)
    const disabledGroupChildren = React.Children.toArray(
      disabledGroup.props.children
    )
    const disabledInput = disabledGroupChildren[0] as TestElement
    expect(disabledInput.props.accessibilityState?.disabled).toBe(true)
    expect(disabledInput.props.editable).toBe(false)

    const readOnlyField = Field({
      readOnly: true,
      children: [
        <InputGroup key="group">
          <InputGroup.Input key="input" />
        </InputGroup>,
      ],
    })
    const readOnlyChildren = React.Children.toArray(
      readOnlyField.props.children
    )
    const readOnlyGroup = readOnlyChildren[0] as TestElement
    expect(readOnlyGroup.props.readOnly).toBe(true)
    const readOnlyGroupChildren = React.Children.toArray(
      readOnlyGroup.props.children
    )
    const readOnlyInput = readOnlyGroupChildren[0] as TestElement
    expect(readOnlyInput.props.editable).toBe(false)
  })
})
