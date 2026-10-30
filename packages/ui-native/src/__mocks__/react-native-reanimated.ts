import * as React from "react"

export const ReduceMotion = {
  System: "system",
  Always: "always",
  Never: "never",
} as const

export const reducedMotion = { enabled: false }

export function useReducedMotion() {
  return reducedMotion.enabled
}

export interface SharedValue<T> {
  value: T
}

export function useSharedValue<T>(initial: T): SharedValue<T> {
  return { value: initial }
}

export function useAnimatedStyle<T>(updater: () => T): T {
  return updater()
}

export function withTiming(
  toValue: number,
  _config?: unknown,
  callback?: (finished: boolean) => void
) {
  callback?.(true)
  return toValue
}

export function withSpring(toValue: number) {
  return toValue
}

export function cancelAnimation() {}

export const Easing = {
  quad: (t: number) => t * t,
  out: (easing: (t: number) => number) => easing,
}

function AnimatedView(props: Record<string, unknown>) {
  return React.createElement("AnimatedView", props)
}

export default { View: AnimatedView }
