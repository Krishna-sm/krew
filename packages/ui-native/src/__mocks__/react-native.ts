import * as React from "react"

export const Text = React.forwardRef<unknown, Record<string, unknown>>(
  function Text(props, ref) {
    return React.createElement("RNText", { ...props, ref })
  }
)

export const StyleSheet = {
  create: <T extends Record<string, unknown>>(styles: T): T => styles,
}
