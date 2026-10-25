import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox"
import * as React from "react"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Typography } from "./typography"

export interface CheckboxContextValue {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string
  id?: string
  onCheckedChange?: (checked: boolean) => void
  controlId: string
  labelId: string
}

const CheckboxContext = React.createContext<CheckboxContextValue | null>(null)

export function useCheckbox(): CheckboxContextValue | null {
  return React.useContext(CheckboxContext)
}

export interface CheckboxProps {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string
  id?: string
  onCheckedChange?: (checked: boolean) => void
  className?: string
  children?: React.ReactNode
}

export function CheckboxRoot({
  checked,
  defaultChecked,
  indeterminate,
  disabled = false,
  required = false,
  readOnly = false,
  name,
  value,
  id: explicitId,
  onCheckedChange,
  className,
  children,
  ...props
}: CheckboxProps & React.LabelHTMLAttributes<HTMLLabelElement>) {
  const generatedId = React.useId()
  const baseId = explicitId ?? generatedId
  const controlId = `${baseId}-control`
  const labelId = `${baseId}-label`

  const contextValue = React.useMemo<CheckboxContextValue>(
    () => ({
      checked,
      defaultChecked,
      indeterminate,
      disabled,
      required,
      readOnly,
      name,
      value,
      id: explicitId,
      onCheckedChange,
      controlId,
      labelId,
    }),
    [
      checked,
      defaultChecked,
      indeterminate,
      disabled,
      required,
      readOnly,
      name,
      value,
      explicitId,
      onCheckedChange,
      controlId,
      labelId,
    ]
  )

  return (
    <CheckboxContext.Provider value={contextValue}>
      <label
        htmlFor={controlId}
        className={cn(
          "inline-flex items-center gap-2.5 select-none",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className
        )}
        {...props}
      >
        {children ?? <CheckboxIndicator />}
      </label>
    </CheckboxContext.Provider>
  )
}

export interface CheckboxIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string
}

export function CheckboxIndicator({
  className,
  ...props
}: CheckboxIndicatorProps) {
  const ctx = useCheckbox()

  return (
    <BaseCheckbox.Root
      id={ctx?.controlId}
      checked={ctx?.checked}
      defaultChecked={ctx?.defaultChecked}
      indeterminate={ctx?.indeterminate}
      disabled={ctx?.disabled}
      required={ctx?.required}
      readOnly={ctx?.readOnly}
      name={ctx?.name}
      value={ctx?.value}
      onCheckedChange={ctx?.onCheckedChange}
      aria-labelledby={ctx?.labelId}
      className={cn(
        "relative flex size-5 shrink-0 items-center justify-center rounded-[4px] border border-border bg-surface transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "data-[checked]:border-brand-strong data-[checked]:bg-brand-strong data-[checked]:text-surface dark:data-[checked]:text-bg",
        "data-[indeterminate]:border-brand-strong data-[indeterminate]:bg-brand-strong data-[indeterminate]:text-surface dark:data-[indeterminate]:text-bg",
        "data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-border data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <BaseCheckbox.Indicator className="flex items-center justify-center">
        {ctx?.indeterminate ? (
          <Icon name="Minus" size={14} color="currentColor" />
        ) : (
          <Icon name="Check" size={14} color="currentColor" />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
}

export interface CheckboxLabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string
  children?: React.ReactNode
}

export function CheckboxLabel({
  className,
  children,
  ...props
}: CheckboxLabelProps) {
  const ctx = useCheckbox()

  return (
    <span
      id={ctx?.labelId}
      className={cn("inline-flex select-none items-center", className)}
      {...props}
    >
      <Typography
        as="span"
        variant="body-14"
        color={ctx?.disabled ? "text-muted" : "text"}
      >
        {children}
      </Typography>
    </span>
  )
}

export type CheckboxComponent = typeof CheckboxRoot & {
  Indicator: typeof CheckboxIndicator
  Label: typeof CheckboxLabel
}

export const Checkbox: CheckboxComponent = Object.assign(CheckboxRoot, {
  Indicator: CheckboxIndicator,
  Label: CheckboxLabel,
})
