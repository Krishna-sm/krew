import * as React from "react"
import { TextInput } from "react-native"
import { afterEach, describe, expect, it, vi } from "vitest"

import { internal } from "../__mocks__/gorhom-bottom-sheet"
import { Button } from "./button"
import { Icon } from "./icon"
import { Input, InputGroup, type TextInputHandle } from "./input"

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  accessibilityLabel?: string
  accessibilityHint?: string
  accessibilityState?: { disabled?: boolean }
  editable?: boolean
  testID?: string
  className?: string
  placeholder?: string
  inset?: string
  pointerEvents?: string
}>

describe("Input & InputGroup (Native)", () => {
  it("renders standalone Input with default height, radius, and surface tokens", () => {
    const inputElement = Input({ placeholder: "Enter email" })
    expect(inputElement).toBeDefined()
    expect(inputElement.props.testID).toBe("input-group")
    expect(inputElement.props.className).toContain("min-h-[48px]")
    expect(inputElement.props.className).toContain("rounded-button")
    expect(inputElement.props.className).toContain("border-border")
    expect(inputElement.props.className).toContain("bg-surface")

    const groupChildren = React.Children.toArray(inputElement.props.children)
    const inputField = groupChildren[0] as TestElement
    expect(inputField.props.testID).toBe("input-field")
    expect(inputField.props.placeholder).toBe("Enter email")
  })

  it("renders InputGroup with composable Prefix, Input, and Suffix", () => {
    const element = InputGroup({
      children: [
        <InputGroup.Prefix key="prefix">
          <Icon name="Envelope" size="sm" color="text-muted" />
        </InputGroup.Prefix>,
        <InputGroup.Input key="input" placeholder="you@company.com" />,
        <InputGroup.Suffix key="suffix" inset="button">
          <Button variant="ghost" size="sm">
            <Button.Label>Verify</Button.Label>
          </Button>
        </InputGroup.Suffix>,
      ],
    })

    const children = React.Children.toArray(element.props.children)
    const prefix = children[0] as TestElement
    expect(prefix.props.testID).toBe("input-prefix")

    const input = children[1] as TestElement
    expect(input.props.testID).toBe("input-field")
    expect(input.props.placeholder).toBe("you@company.com")

    const suffix = children[2] as TestElement
    expect(suffix.props.testID).toBe("input-suffix")
    expect(suffix.props.className).toContain("-mr-2.5")
  })

  it("renders 1.5px focus overlay when forceFocused or focused without layout shift", () => {
    const focusedGroup = InputGroup({
      forceFocused: true,
      children: [<InputGroup.Input key="input" />],
    })

    const children = React.Children.toArray(focusedGroup.props.children)
    const overlay = children.find(
      (c) => (c as TestElement).props?.testID === "input-focus-overlay"
    ) as TestElement

    expect(overlay).toBeDefined()
    expect(overlay.props.className).toContain("border-brand")
    expect(overlay.props.className).toContain("border-[1.5px]")
  })

  it("renders 1.5px error overlay when invalid=true", () => {
    const errorGroup = InputGroup({
      invalid: true,
      children: [<InputGroup.Input key="input" />],
    })

    const children = React.Children.toArray(errorGroup.props.children)
    const errorOverlay = children.find(
      (c) => (c as TestElement).props?.testID === "input-error-overlay"
    ) as TestElement

    expect(errorOverlay).toBeDefined()
    expect(errorOverlay.props.className).toContain("border-status-rejected")
    expect(errorOverlay.props.className).toContain("border-[1.5px]")
  })

  it("renders disabled state with bg-bg and opacity-50 on the box only", () => {
    const disabledGroup = InputGroup({
      disabled: true,
      children: [<InputGroup.Input key="input" />],
    })

    expect(disabledGroup.props.className).toContain("bg-bg")
    expect(disabledGroup.props.className).toContain("opacity-50")
    expect(disabledGroup.props.accessibilityState?.disabled).toBe(true)

    const children = React.Children.toArray(disabledGroup.props.children)
    const input = children[0] as TestElement
    expect(input.props.editable).toBe(false)
  })

  it("renders readOnly state with bg-bg and editable=false without focus overlay", () => {
    const readOnlyGroup = InputGroup({
      readOnly: true,
      forceFocused: true,
      children: [<InputGroup.Input key="input" />],
    })

    expect(readOnlyGroup.props.className).toContain("bg-bg")

    const children = React.Children.toArray(readOnlyGroup.props.children)
    const focusOverlay = children.find(
      (c) => (c as TestElement).props?.testID === "input-focus-overlay"
    )
    expect(focusOverlay).toBeUndefined()

    const input = children[0] as TestElement
    expect(input.props.editable).toBe(false)
  })

  it("satisfies React Hook Form Controller contract: forwards ref and executes handlers", () => {
    const mockOnFocus = vi.fn()
    const mockOnBlur = vi.fn()
    const mockOnChangeText = vi.fn()
    let capturedRef: TextInputHandle | null = null

    const inputElement = InputGroup.Input({
      ref: (node: TextInputHandle | null) => {
        capturedRef = node
      },
      onFocus: mockOnFocus,
      onBlur: mockOnBlur,
      onChangeText: mockOnChangeText,
      value: "test@krew.dev",
    })

    expect(inputElement).toBeDefined()
    expect(inputElement.props.value).toBe("test@krew.dev")

    const mockNode = {
      focus: vi.fn(),
      blur: vi.fn(),
      isFocused: () => false,
      clear: vi.fn(),
    } as unknown as TextInputHandle
    inputElement.props.ref?.(mockNode)
    expect(capturedRef).toBe(mockNode)
    expect(
      typeof (capturedRef as unknown as { focus: () => void })?.focus
    ).toBe("function")

    // Trigger focus and blur handlers
    inputElement.props.onFocus?.(
      {} as Parameters<NonNullable<typeof inputElement.props.onFocus>>[0]
    )
    expect(mockOnFocus).toHaveBeenCalledTimes(1)

    inputElement.props.onBlur?.(
      {} as Parameters<NonNullable<typeof inputElement.props.onBlur>>[0]
    )
    expect(mockOnBlur).toHaveBeenCalledTimes(1)
  })

  it("renders character counter with showCount and maxLength", () => {
    const inputElement = Input({
      placeholder: "Code",
      maxLength: 10,
      showCount: true,
      defaultValue: "KREW",
    })

    const children = React.Children.toArray(inputElement.props.children)
    const counter = children.find(
      (c) => (c as TestElement).props?.testID === "input-counter"
    ) as TestElement

    expect(counter).toBeDefined()
    expect(counter.props.testID).toBe("input-counter")
  })

  it("renders multiline Input with vertical layout, min-height token, and top-aligned text", () => {
    const inputElement = Input({
      placeholder: "Description",
      multiline: true,
      numberOfLines: 4,
      maxLength: 500,
      showCount: true,
      defaultValue: "Testing multiline",
    })

    expect(inputElement.props.className).toContain("flex-col")
    expect(inputElement.props.className).toContain("min-h-[100px]")

    const children = React.Children.toArray(inputElement.props.children)
    const inputField = children[0] as TestElement
    expect(inputField.props.testID).toBe("input-field")

    const counter = children.find(
      (c) => (c as TestElement).props?.testID === "input-counter"
    ) as TestElement
    expect(counter).toBeDefined()
    expect(counter.props.className).toContain("self-end")
  })

  describe("inside a BottomSheet", () => {
    afterEach(() => {
      internal.insideSheet = false
    })

    it("renders the sheet's keyboard-aware text input so the sheet moves above the keyboard", () => {
      internal.insideSheet = true
      const field = InputGroup.Input({ placeholder: "Role name" })

      expect(field.type).not.toBe(TextInput)
      expect(field.props.placeholder).toBe("Role name")
      expect(field.props.testID).toBe("input-field")
    })

    it("renders a plain TextInput outside a sheet", () => {
      expect(InputGroup.Input({ placeholder: "Email" }).type).toBe(TextInput)
    })

    it("forwards the native input from the sheet's text input to the caller's ref", () => {
      internal.insideSheet = true
      const ref = vi.fn()
      const field = InputGroup.Input({ ref }) as React.ReactElement<{
        ref: (node: unknown) => void
      }>
      const native = { focus: vi.fn(), blur: vi.fn() }

      field.props.ref(native)
      expect(ref).toHaveBeenCalledWith(native)
      field.props.ref(undefined)
      expect(ref).toHaveBeenLastCalledWith(null)
    })
  })
})
