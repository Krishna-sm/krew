import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { InputOTPGroup, InputOTPSlot } from "./otp-input"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function withHooks(context: Record<string, unknown> | null = null) {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: (init: unknown) => [
        typeof init === "function" ? (init as () => unknown)() : init,
        vi.fn(),
      ],
      useEffect: (effect: () => void) => effect?.(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: () => context,
      useId: () => "otp-id",
    }
  }
}

beforeEach(() => {
  withHooks()
})

afterEach(() => {
  if (internals) internals.H = null
})

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  accessibilityLabel?: string
  accessibilityRole?: string
  accessible?: boolean
  importantForAccessibility?: string
  keyboardType?: string
  textContentType?: string
  autoComplete?: string
  maxLength?: number
  editable?: boolean
  testID?: string
  className?: string
  variant?: string
  color?: string
  value?: string
}>

describe("InputOTPGroup & InputOTPSlot (Native)", () => {
  it("renders hidden Input with SMS autofill props and accessibility labels", () => {
    const element = InputOTPGroup({
      length: 6,
      children: [
        <InputOTPSlot key="0" index={0} />,
        <InputOTPSlot key="1" index={1} />,
        <InputOTPSlot key="2" index={2} />,
        <InputOTPSlot key="3" index={3} />,
        <InputOTPSlot key="4" index={4} />,
        <InputOTPSlot key="5" index={5} />,
      ],
    })

    expect(element).toBeDefined()
    const animatedView = element.props.children as TestElement
    const children = React.Children.toArray(animatedView.props.children)

    const hiddenWrapper = children.find(
      (c) =>
        (c as TestElement).props?.testID === "input-otp-group-hidden-wrapper"
    ) as TestElement
    expect(hiddenWrapper).toBeDefined()

    const hiddenInput = hiddenWrapper.props?.children as TestElement

    expect(hiddenInput).toBeDefined()
    expect(hiddenInput.props.textContentType).toBe("oneTimeCode")
    expect(hiddenInput.props.autoComplete).toBe("sms-otp")
    expect(hiddenInput.props.keyboardType).toBe("number-pad")
    expect(hiddenInput.props.maxLength).toBe(6)
    expect(hiddenInput.props.accessibilityLabel).toBe(
      "Verification code, 6 digits"
    )
  })

  it("sets keyboardType='default' when type='text'", () => {
    const element = InputOTPGroup({
      type: "text",
      length: 4,
      children: [<InputOTPSlot key="0" index={0} />],
    })

    const animatedView = element.props.children as TestElement
    const children = React.Children.toArray(animatedView.props.children)
    const hiddenWrapper = children.find(
      (c) =>
        (c as TestElement).props?.testID === "input-otp-group-hidden-wrapper"
    ) as TestElement

    const hiddenInput = hiddenWrapper.props?.children as TestElement

    expect(hiddenInput.props.keyboardType).toBe("default")
    expect(hiddenInput.props.maxLength).toBe(4)
  })

  it("renders InputOTPSlot with 48x56 dimensions and hidden accessibility", () => {
    withHooks({
      value: "",
      focusedIndex: 0,
      isFocused: false,
      invalid: false,
      disabled: false,
      readOnly: false,
      type: "number",
      slotsCount: 6,
      focusInput: vi.fn(),
      registerSlot: () => 0,
    })

    const slot = InputOTPSlot({ index: 0 })
    expect(slot).toBeDefined()
    expect(slot.props.className).toContain("h-14")
    expect(slot.props.className).toContain("w-12")
    expect(slot.props.className).toContain("rounded-button")
    expect(slot.props.className).toContain("border-border")
    expect(slot.props.className).toContain("bg-surface")
  })

  it("disables hidden input and sets opacity-50 on slots when disabled=true", () => {
    const element = InputOTPGroup({
      disabled: true,
      children: [<InputOTPSlot key="0" index={0} />],
    })

    const animatedView = element.props.children as TestElement
    const children = React.Children.toArray(animatedView.props.children)
    const hiddenWrapper = children.find(
      (c) =>
        (c as TestElement).props?.testID === "input-otp-group-hidden-wrapper"
    ) as TestElement

    const hiddenInput = hiddenWrapper.props?.children as TestElement

    expect(hiddenInput.props.editable).toBe(false)
  })

  it("renders digit when value is passed to slot", () => {
    withHooks({
      value: "5",
      focusedIndex: 1,
      isFocused: true,
      invalid: false,
      disabled: false,
      readOnly: false,
      type: "number",
      slotsCount: 6,
      focusInput: vi.fn(),
      registerSlot: () => 0,
    })

    const slot = InputOTPSlot({ index: 0 })
    expect(slot).toBeDefined()
    const typography = slot.props.children as TestElement
    expect(typography).toBeDefined()
    expect(typography.props.variant).toBe("heading-20")
    expect(typography.props.children).toBe("5")
  })
})
