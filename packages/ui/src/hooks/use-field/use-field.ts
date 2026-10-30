import * as React from "react"

export interface FieldState {
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

export interface FieldContextValue extends Required<FieldState> {
  controlId: string
  labelId: string
  descriptionId: string | undefined
  errorId: string | undefined
  register: (part: "description" | "error") => () => void
}

export const FieldContext = React.createContext<FieldContextValue | null>(null)

export function useField(): FieldContextValue | null {
  return React.useContext(FieldContext)
}
