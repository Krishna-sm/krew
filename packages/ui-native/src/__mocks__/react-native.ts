import * as React from "react"

export function Text(props: Record<string, unknown>) {
  return React.createElement("RNText", props)
}

export function View(props: Record<string, unknown>) {
  return React.createElement("RNView", props)
}

export function Image(props: Record<string, unknown>) {
  return React.createElement("RNImage", props)
}

export function Pressable(
  props: Record<string, unknown> & {
    children?:
      | React.ReactNode
      | ((state: { pressed: boolean }) => React.ReactNode)
    style?: unknown
  }
) {
  const { children, style, ...rest } = props
  const renderedChildren =
    typeof children === "function" ? children({ pressed: false }) : children
  const resolvedStyle =
    typeof style === "function" ? style({ pressed: false }) : style
  return React.createElement(
    "RNPressable",
    { ...rest, style: resolvedStyle },
    renderedChildren
  )
}

export function ScrollView({
  ref,
  ...props
}: Record<string, unknown> & {
  ref?: React.Ref<{
    scrollTo: (options: { x: number; animated?: boolean }) => void
  }>
}) {
  React.useImperativeHandle(ref, () => ({ scrollTo: () => {} }))
  return React.createElement("RNScrollView", props)
}

export function ActivityIndicator(props: Record<string, unknown>) {
  return React.createElement("RNActivityIndicator", props)
}

export function Switch(props: Record<string, unknown>) {
  return React.createElement("RNSwitch", props)
}

export function Modal(
  props: Record<string, unknown> & {
    visible?: boolean
    children?: React.ReactNode
  }
) {
  if (props.visible === false) return null
  return React.createElement("RNModal", props, props.children)
}

export function useWindowDimensions() {
  return { width: 375, height: 812, scale: 2, fontScale: 1 }
}

export const Dimensions = {
  get: () => ({ width: 375, height: 812, scale: 2, fontScale: 1 }),
  addEventListener: () => ({ remove: () => {} }),
}

export function TextInput({
  ref,
  ...props
}: Record<string, unknown> & {
  ref?: React.Ref<{
    focus: () => void
    blur: () => void
    isFocused: () => boolean
    clear: () => void
  }>
}) {
  React.useImperativeHandle(ref, () => ({
    focus: () => {},
    blur: () => {},
    isFocused: () => false,
    clear: () => {},
  }))
  return React.createElement("RNTextInput", { ...props, ref })
}

export function useColorScheme() {
  return "light"
}

export const StyleSheet = {
  create: <T extends Record<string, unknown>>(styles: T): T => styles,
  absoluteFill: {
    position: "absolute" as const,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
}

export const Platform = {
  OS: "ios" as "ios" | "android" | "web",
  select: <T>(obj: { ios?: T; android?: T; default?: T }): T | undefined =>
    (obj as Record<string, T>)[Platform.OS] ?? obj.default,
}

class MockAnimatedValue {
  value: number
  constructor(initial: number) {
    this.value = initial
  }
  setValue(v: number) {
    this.value = v
  }
  interpolate() {
    return this.value
  }
  stopAnimation() {}
}

export const Animated = {
  View: (props: Record<string, unknown>) =>
    React.createElement("RNAnimatedView", props),
  Value: MockAnimatedValue,
  timing: () => ({
    start: (cb?: (result: { finished: boolean }) => void) =>
      cb?.({ finished: true }),
    stop: () => {},
  }),
  spring: () => ({
    start: (cb?: (result: { finished: boolean }) => void) =>
      cb?.({ finished: true }),
    stop: () => {},
  }),
  loop: (animation: {
    start: (cb?: (r: { finished: boolean }) => void) => void
    stop: () => void
  }) => ({
    start: (cb?: (result: { finished: boolean }) => void) =>
      animation.start(cb),
    stop: () => animation.stop(),
  }),
  delay: () => ({
    start: (cb?: (result: { finished: boolean }) => void) =>
      cb?.({ finished: true }),
    stop: () => {},
  }),
  sequence: (
    animations: Array<{
      start: (cb?: (r: { finished: boolean }) => void) => void
      stop: () => void
    }>
  ) => ({
    start: (cb?: (result: { finished: boolean }) => void) => {
      animations.forEach((a) => a.start())
      cb?.({ finished: true })
    },
    stop: () => {
      animations.forEach((a) => a.stop())
    },
  }),
}

export const AccessibilityInfo = {
  isReduceMotionEnabled: () => Promise.resolve(false),
  isScreenReaderEnabled: () => Promise.resolve(false),
  addEventListener: () => ({ remove: () => {} }),
  announceForAccessibility: (message: string) => message,
}

export const Keyboard = {
  addListener: () => ({ remove: () => {} }),
  dismiss: () => {},
}

const appStateListeners = new Set<(status: string) => void>()
export const AppState = {
  currentState: "active",
  addEventListener: (_type: string, listener: (status: string) => void) => {
    appStateListeners.add(listener)
    return {
      remove: () => {
        appStateListeners.delete(listener)
      },
    }
  },
  _emitChange: (status: string) => {
    AppState.currentState = status
    appStateListeners.forEach((listener) => listener(status))
  },
  _reset: () => {
    AppState.currentState = "active"
    appStateListeners.clear()
  },
}

export const Easing = {
  linear: (t: number) => t,
  ease: (t: number) => t,
  quad: (t: number) => t,
  out: (f: unknown) => f,
  in: (f: unknown) => f,
  inOut: (f: unknown) => f,
}
