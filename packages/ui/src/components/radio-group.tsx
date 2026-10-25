import { Radio as BaseRadio } from "@base-ui/react/radio"
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group"
import * as React from "react"
import { cn } from "../lib/utils"
import { Typography } from "./typography"

export interface RadioGroupContextValue {
  disabled?: boolean
  readOnly?: boolean
  name?: string
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
  null
)

export function useRadioGroup(): RadioGroupContextValue | null {
  return React.useContext(RadioGroupContext)
}

export interface RadioItemContextValue {
  value: string
  disabled: boolean
  controlId: string
  labelId: string
}

const RadioItemContext = React.createContext<RadioItemContextValue | null>(null)

export function useRadioItem(): RadioItemContextValue | null {
  return React.useContext(RadioItemContext)
}

export interface RadioGroupProps<T extends string = string> {
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  name?: string
  orientation?: "horizontal" | "vertical"
  className?: string
  children?: React.ReactNode
}

export function RadioGroupRoot<T extends string = string>({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  readOnly = false,
  required = false,
  name,
  orientation = "vertical",
  className,
  children,
  ...props
}: RadioGroupProps<T> &
  Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "value" | "defaultValue" | "onChange"
  >) {
  const groupContextValue = React.useMemo<RadioGroupContextValue>(
    () => ({
      disabled,
      readOnly,
      name,
    }),
    [disabled, readOnly, name]
  )

  return (
    <RadioGroupContext.Provider value={groupContextValue}>
      <BaseRadioGroup<T>
        value={value}
        defaultValue={defaultValue}
        onValueChange={(val: T) => onValueChange?.(val)}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        aria-orientation={orientation}
        className={cn(
          "flex",
          orientation === "horizontal"
            ? "flex-row flex-wrap gap-5"
            : "flex-col gap-3",
          className
        )}
        {...props}
      >
        {children}
      </BaseRadioGroup>
    </RadioGroupContext.Provider>
  )
}

export interface RadioGroupItemProps {
  value: string
  disabled?: boolean
  id?: string
  className?: string
  children?: React.ReactNode
}

export function RadioGroupItem({
  value,
  disabled = false,
  id: explicitId,
  className,
  children,
  ...props
}: RadioGroupItemProps & React.LabelHTMLAttributes<HTMLLabelElement>) {
  const group = useRadioGroup()
  const generatedId = React.useId()
  const baseId = explicitId ?? generatedId
  const controlId = `${baseId}-control`
  const labelId = `${baseId}-label`

  const isItemDisabled = Boolean(disabled || group?.disabled)

  const itemContextValue = React.useMemo<RadioItemContextValue>(
    () => ({
      value,
      disabled: isItemDisabled,
      controlId,
      labelId,
    }),
    [value, isItemDisabled, controlId, labelId]
  )

  return (
    <RadioItemContext.Provider value={itemContextValue}>
      <label
        htmlFor={controlId}
        className={cn(
          "inline-flex items-center gap-2.5 select-none",
          isItemDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className
        )}
        {...props}
      >
        {children ?? <RadioGroupIndicator />}
      </label>
    </RadioItemContext.Provider>
  )
}

export interface RadioGroupIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string
}

export function RadioGroupIndicator({
  className,
  ...props
}: RadioGroupIndicatorProps) {
  const item = useRadioItem()
  if (!item) {
    throw new Error(
      "RadioGroup.Indicator must be used within a RadioGroup.Item"
    )
  }

  return (
    <BaseRadio.Root
      value={item.value}
      disabled={item.disabled}
      id={item.controlId}
      aria-labelledby={item.labelId}
      className={cn(
        "relative flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-surface transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "data-[checked]:border-brand-strong data-[checked]:bg-brand-strong",
        "data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-border data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <BaseRadio.Indicator className="flex items-center justify-center">
        <span className="size-2 rounded-full bg-surface dark:bg-bg" />
      </BaseRadio.Indicator>
    </BaseRadio.Root>
  )
}

export interface RadioGroupLabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string
  children?: React.ReactNode
}

export function RadioGroupLabel({
  className,
  children,
  ...props
}: RadioGroupLabelProps) {
  const item = useRadioItem()

  return (
    <span
      id={item?.labelId}
      className={cn("inline-flex select-none items-center", className)}
      {...props}
    >
      <Typography
        as="span"
        variant="body-14"
        color={item?.disabled ? "text-muted" : "text"}
      >
        {children}
      </Typography>
    </span>
  )
}

export type RadioGroupComponent = typeof RadioGroupRoot & {
  Item: typeof RadioGroupItem
  Indicator: typeof RadioGroupIndicator
  Label: typeof RadioGroupLabel
}

export const RadioGroup: RadioGroupComponent = Object.assign(RadioGroupRoot, {
  Item: RadioGroupItem,
  Indicator: RadioGroupIndicator,
  Label: RadioGroupLabel,
})
