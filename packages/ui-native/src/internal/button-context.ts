import type { ButtonSize, ButtonVariant } from "@krew/ui-shared/button"
import type { ColorName } from "@krew/ui-shared/tokens"
import * as React from "react"

export interface ButtonContextValue {
  variant: ButtonVariant
  size: ButtonSize
  disabled: boolean
  loading: boolean
  contentColor: ColorName
  iconSize: number
  className?: string
}

export const ButtonContext = React.createContext<ButtonContextValue | null>(
  null
)

export function useButtonContext(): ButtonContextValue {
  const context = React.useContext(ButtonContext)
  if (!context) {
    throw new Error("[Button] Subcomponents must be used within a <Button>.")
  }
  return context
}
