import * as React from "react"

export function Text(props: Record<string, unknown>) {
  return React.createElement("RNText", props)
}

export function View(props: Record<string, unknown>) {
  return React.createElement("RNView", props)
}

export function Pressable(
  props: Record<string, unknown> & {
    children?:
      React.ReactNode | ((state: { pressed: boolean }) => React.ReactNode)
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

export function ActivityIndicator(props: Record<string, unknown>) {
  return React.createElement("RNActivityIndicator", props)
}

export function useColorScheme() {
  return "light"
}

export const StyleSheet = {
  create: <T extends Record<string, unknown>>(styles: T): T => styles,
}
