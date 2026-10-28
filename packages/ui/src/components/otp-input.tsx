import { OTPField } from "@base-ui/react"
import * as React from "react"
import { cn } from "../lib/utils"
import { useField } from "./field"

export interface InputOTPGroupContextValue {
  invalid: boolean
  disabled: boolean
  readOnly: boolean
  autoFocus: boolean
  type: "number" | "text"
}

const InputOTPGroupContext =
  React.createContext<InputOTPGroupContextValue | null>(null)

export function useInputOTPGroup(): InputOTPGroupContextValue | null {
  return React.useContext(InputOTPGroupContext)
}

export interface InputOTPGroupProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  type?: "number" | "text"
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onComplete?: (code: string) => void
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  autoFocus?: boolean
  name?: string
  id?: string
  className?: string
  testID?: string
  children?: React.ReactNode
}

export const InputOTPGroup = React.forwardRef<
  HTMLDivElement,
  InputOTPGroupProps
>(function InputOTPGroup(
  {
    type = "number",
    length,
    value,
    defaultValue,
    onValueChange,
    onComplete,
    invalid,
    disabled,
    readOnly,
    autoFocus,
    name,
    id,
    className,
    testID = "input-otp-group",
    children,
    ...props
  },
  ref
) {
  const field = useField()

  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isReadOnly = readOnly ?? field?.readOnly ?? false

  const childCount = React.Children.count(children)
  const resolvedLength = length ?? (childCount > 0 ? childCount : 6)
  const resolvedId = id ?? field?.controlId

  const resolvedDescribedBy =
    [field?.descriptionId, field?.errorId, props["aria-describedby"]]
      .filter(Boolean)
      .join(" ") || undefined

  const contextValue = React.useMemo<InputOTPGroupContextValue>(
    () => ({
      invalid: isInvalid,
      disabled: isDisabled,
      readOnly: isReadOnly,
      autoFocus: autoFocus ?? false,
      type,
    }),
    [isInvalid, isDisabled, isReadOnly, autoFocus, type]
  )

  return (
    <InputOTPGroupContext.Provider value={contextValue}>
      <OTPField.Root
        ref={ref}
        id={resolvedId}
        name={name}
        length={resolvedLength}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        onValueComplete={onComplete}
        disabled={isDisabled}
        readOnly={isReadOnly}
        validationType={type === "number" ? "numeric" : "alphanumeric"}
        inputMode={type === "number" ? "numeric" : "text"}
        aria-invalid={isInvalid ? "true" : undefined}
        aria-describedby={resolvedDescribedBy}
        aria-labelledby={field?.labelId ?? props["aria-labelledby"]}
        data-testid={testID}
        className={cn(
          "flex flex-row items-center justify-center gap-2 max-[360px]:gap-1.5",
          isInvalid && "otp-shake",
          className
        )}
        {...props}
      >
        {children}
      </OTPField.Root>
    </InputOTPGroupContext.Provider>
  )
})

export interface InputOTPSlotProps extends Omit<
  React.ComponentPropsWithoutRef<typeof OTPField.Input>,
  "children"
> {
  index?: number
  className?: string
  testID?: string
}

export const InputOTPSlot = React.forwardRef<
  HTMLInputElement,
  InputOTPSlotProps
>(function InputOTPSlot(
  { index, className, testID = "input-otp-slot", ...props },
  ref
) {
  const group = useInputOTPGroup()
  const isInvalid = group?.invalid ?? false
  const isDisabled = group?.disabled ?? false

  const ariaLabel = typeof index === "number" ? `Digit ${index + 1}` : undefined

  return (
    <OTPField.Input
      ref={ref}
      aria-label={ariaLabel}
      autoFocus={group?.autoFocus && index === 0}
      data-testid={testID}
      data-index={index}
      className={cn(
        "h-14 w-12 rounded-button border text-center font-sans text-heading-20 font-semibold tabular-nums outline-none transition-colors",
        "max-[360px]:h-13 max-[360px]:w-10",
        "bg-surface border-border text-text caret-brand",
        "focus:border-brand focus:ring-4 focus:ring-brand/12",
        "data-[filled]:border-brand",
        isInvalid &&
          "border-status-rejected bg-status-rejected-bg text-status-rejected focus:border-status-rejected focus:ring-status-rejected/12 data-[filled]:border-status-rejected",
        isDisabled && "opacity-50 cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
})
