import { colors } from "@krew/ui-shared/tokens"
import * as Haptics from "expo-haptics"
import * as React from "react"
import { Platform, Switch as RNSwitch } from "react-native"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type {
  MockPanGesture,
  MockTapGesture,
} from "../__mocks__/react-native-gesture-handler"
import { Switch, type SwitchProps } from "./switch"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

type TestElement = React.ReactElement<{
  value?: boolean
  disabled?: boolean
  trackColor?: { false: string; true: string }
  thumbColor?: string
  ios_backgroundColor?: string
  testID?: string
  accessibilityLabel?: string
  accessibilityHint?: string
  accessibilityRole?: string
  accessibilityState?: { checked?: boolean; disabled?: boolean }
  accessibilityActions?: Array<{ name: string }>
  onAccessibilityAction?: (event: {
    nativeEvent: { actionName: string }
  }) => void
  onValueChange?: (val: boolean) => void
  gesture?: { gestures: [MockPanGesture, MockTapGesture] }
  children?: React.ReactNode
}>

function renderSwitch(props: SwitchProps = {}) {
  let internalState = props.defaultChecked ?? false
  const setInternalState = vi.fn((val: boolean) => {
    internalState = val
  })

  if (internals) {
    internals.H = {
      useState: (init: unknown) => [init ?? internalState, setInternalState],
      useCallback: (fn: unknown) => fn,
      useMemo: (fn: () => unknown) => fn(),
      useEffect: (effect: () => void) => effect(),
      useRef: <T,>(current: T) => ({ current }),
    }
  }

  const rootElement = Switch(props) as TestElement
  const element =
    typeof rootElement.type === "function"
      ? ((rootElement.type as (props: unknown) => React.ReactNode)(
          rootElement.props
        ) as TestElement)
      : rootElement

  return {
    element,
    setInternalState,
    getInternalState: () => internalState,
  }
}

describe("Switch (iOS)", () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    ;(Platform as { OS: string }).OS = "ios"
    vi.clearAllMocks()
  })

  afterEach(() => {
    ;(Platform as { OS: string }).OS = originalOS
    if (internals) internals.H = null
  })

  it("renders native RNSwitch with default unchecked state", () => {
    const { element } = renderSwitch({
      testID: "switch-ios",
      accessibilityLabel: "Push notifications",
    })

    expect(element.type).toBe(RNSwitch)
    expect(element.props.value).toBe(false)
    expect(element.props.testID).toBe("switch-ios")
    expect(element.props.accessibilityLabel).toBe("Push notifications")
    expect(element.props.trackColor).toEqual({
      false: colors.border.light,
      true: colors["brand-strong"].light,
    })
    expect(element.props.thumbColor).toBe(colors.surface.light)
    expect(element.props.ios_backgroundColor).toBe(colors.border.light)
  })

  it("renders controlled checked state", () => {
    const { element } = renderSwitch({ checked: true })

    expect(element.type).toBe(RNSwitch)
    expect(element.props.value).toBe(true)
  })

  it("handles disabled state", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      disabled: true,
      onCheckedChange,
    })

    expect(element.props.disabled).toBe(true)
    element.props.onValueChange?.(true)
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("triggers onCheckedChange callback when value changes", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      defaultChecked: false,
      onCheckedChange,
    })

    element.props.onValueChange?.(true)
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })
})

describe("Switch (Android)", () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    ;(Platform as { OS: string }).OS = "android"
    vi.clearAllMocks()
  })

  afterEach(() => {
    ;(Platform as { OS: string }).OS = originalOS
    if (internals) internals.H = null
  })

  it("renders GestureDetector and Animated.View with role=switch", () => {
    const { element } = renderSwitch({
      checked: true,
      testID: "switch-android",
      accessibilityLabel: "Dark mode",
      accessibilityHint: "Toggles dark mode theme",
    })

    expect(element.props.gesture).toBeDefined()
    const root = element.props.children as TestElement
    expect(root.props.accessibilityRole).toBe("switch")
    expect(root.props.accessibilityState?.checked).toBe(true)
    expect(root.props.accessibilityState?.disabled).toBe(false)
    expect(root.props.accessibilityLabel).toBe("Dark mode")
    expect(root.props.accessibilityHint).toBe("Toggles dark mode theme")
    expect(root.props.testID).toBe("switch-android")
  })

  it("handles tap gesture to toggle state and invoke haptics", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      defaultChecked: false,
      onCheckedChange,
    })

    const [panGesture, tapGesture] = element.props.gesture!.gestures
    expect(panGesture).toBeDefined()
    expect(tapGesture).toBeDefined()

    tapGesture.onEndHandler?.({ y: 12 })
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1)
  })

  it("handles pan gesture past threshold to toggle checked state", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      defaultChecked: false,
      onCheckedChange,
    })

    const [panGesture] = element.props.gesture!.gestures

    panGesture.onStartHandler?.()
    panGesture.onUpdateHandler?.({ translationX: 15 })
    panGesture.onEndHandler?.({ translationX: 15, velocityX: 0 })

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(Haptics.selectionAsync).toHaveBeenCalled()
  })

  it("handles pan gesture under threshold without toggling", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      defaultChecked: false,
      onCheckedChange,
    })

    const [panGesture] = element.props.gesture!.gestures

    panGesture.onStartHandler?.()
    panGesture.onUpdateHandler?.({ translationX: 4 })
    panGesture.onEndHandler?.({ translationX: 4, velocityX: 0 })

    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("handles flick pan gesture using velocity", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      defaultChecked: false,
      onCheckedChange,
    })

    const [panGesture] = element.props.gesture!.gestures

    panGesture.onStartHandler?.()
    panGesture.onUpdateHandler?.({ translationX: 3 })
    panGesture.onEndHandler?.({ translationX: 3, velocityX: 500 })

    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it("disables gestures when disabled=true", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      disabled: true,
      defaultChecked: false,
      onCheckedChange,
    })

    const [panGesture, tapGesture] = element.props.gesture!.gestures
    expect(panGesture.config.enabled).toBe(false)
    expect(tapGesture.config.enabled).toBe(false)

    const root = element.props.children as TestElement
    expect(root.props.accessibilityState?.disabled).toBe(true)
  })

  it("supports accessibility 'activate' action", () => {
    const onCheckedChange = vi.fn()
    const { element } = renderSwitch({
      defaultChecked: false,
      onCheckedChange,
    })

    const root = element.props.children as TestElement
    root.props.onAccessibilityAction?.({
      nativeEvent: { actionName: "activate" },
    })

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(Haptics.selectionAsync).toHaveBeenCalled()
  })
})
