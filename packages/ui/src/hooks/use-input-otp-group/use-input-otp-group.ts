import * as React from "react"

export interface InputOTPGroupContextValue {
  invalid: boolean
  disabled: boolean
  readOnly: boolean
  autoFocus: boolean
  type: "number" | "text"
}

export const InputOTPGroupContext =
  React.createContext<InputOTPGroupContextValue | null>(null)

export function useInputOTPGroup(): InputOTPGroupContextValue | null {
  return React.useContext(InputOTPGroupContext)
}
