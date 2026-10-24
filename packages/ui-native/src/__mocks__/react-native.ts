import * as React from "react"

export function Text(props: Record<string, unknown>) {
  return React.createElement("RNText", props)
}

export const StyleSheet = {
  create: <T extends Record<string, unknown>>(styles: T): T => styles,
}
