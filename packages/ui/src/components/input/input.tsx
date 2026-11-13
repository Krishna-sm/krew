import { Input as BaseInput } from "@base-ui/react/input"
import {
  clampMaxLength,
  formatCharacterCount,
  getCharacterCount,
  getCharacterLimitStatus,
} from "@krew/ui-shared/input-limit"
import * as React from "react"

import { useField } from "../../hooks/use-field"
import { cn } from "../../lib/utils"

interface InputGroupContextValue {
  inputRef: React.RefObject<HTMLInputElement | null>
  invalid: boolean
  disabled: boolean
  readOnly: boolean
  limitCount: number
  limitMax?: number
  setLimitState: (count: number, max?: number) => void
}

const InputGroupContext = React.createContext<InputGroupContextValue | null>(
  null
)

function useInputGroup(): InputGroupContextValue | null {
  return React.useContext(InputGroupContext)
}

export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  "data-state"?: string
  children?: React.ReactNode
}

export function InputGroupRoot({
  invalid,
  disabled,
  readOnly,
  className,
  onMouseDown,
  children,
  ...props
}: InputGroupProps) {
  const field = useField()
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isReadOnly = readOnly ?? field?.readOnly ?? false

  const [limitState, setLimitStateInternal] = React.useState<{
    count: number
    max?: number
  }>({ count: 0 })

  const setLimitState = React.useCallback((count: number, max?: number) => {
    setLimitStateInternal((prev) => {
      if (prev.count === count && prev.max === max) return prev
      return { count, max }
    })
  }, [])

  const contextValue = React.useMemo<InputGroupContextValue>(
    () => ({
      inputRef,
      invalid: isInvalid,
      disabled: isDisabled,
      readOnly: isReadOnly,
      limitCount: limitState.count,
      limitMax: limitState.max,
      setLimitState,
    }),
    [
      isInvalid,
      isDisabled,
      isReadOnly,
      limitState.count,
      limitState.max,
      setLimitState,
    ]
  )

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseDown?.(e)
    if (e.defaultPrevented) return

    const target = e.target as HTMLElement | null
    if (target?.closest("button, a, input, textarea, select, [role=button]")) {
      return
    }

    e.preventDefault()
    inputRef.current?.focus()
  }

  return (
    <InputGroupContext.Provider value={contextValue}>
      <div
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={isDisabled ? "true" : undefined}
        data-readonly={isReadOnly ? "true" : undefined}
        onMouseDown={handleMouseDown}
        className={cn(
          "relative flex h-12 w-full flex-row items-center gap-2 rounded-button border border-border bg-surface px-4 transition-colors",
          !isDisabled &&
            !isReadOnly &&
            !isInvalid &&
            "hover:border-text-muted/40",
          !isReadOnly &&
            "focus-within:border-brand focus-within:ring-[0.5px] focus-within:ring-brand focus-within:ring-inset",
          props["data-state"] === "focus" &&
            !isReadOnly &&
            "border-brand ring-[0.5px] ring-brand ring-inset",
          isInvalid &&
            "border-status-rejected ring-[0.5px] ring-status-rejected ring-inset focus-within:border-status-rejected focus-within:ring-status-rejected",
          isDisabled && "cursor-not-allowed bg-bg opacity-50",
          isReadOnly && "cursor-default bg-bg",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </InputGroupContext.Provider>
  )
}

export interface InputGroupPrefixProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export function InputGroupPrefix({
  className,
  children,
  ...props
}: InputGroupPrefixProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center text-body-14 text-text-muted select-none",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface InputGroupAddonProps extends React.HTMLAttributes<HTMLDivElement> {
  inset?: "default" | "button"
  children?: React.ReactNode
}

export function InputGroupSuffix({
  inset = "default",
  className,
  children,
  ...props
}: InputGroupAddonProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center text-body-14 text-text-muted select-none",
        inset === "button" && "-mr-2.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface InputGroupCounterProps extends React.HTMLAttributes<HTMLSpanElement> {
  current?: number
  max?: number
}

export function InputGroupCounter({
  className,
  current: explicitCurrent,
  max: explicitMax,
  ...props
}: InputGroupCounterProps) {
  const group = useInputGroup()
  const current = explicitCurrent ?? group?.limitCount ?? 0
  const max = explicitMax ?? group?.limitMax

  if (max === undefined) return null

  const status = getCharacterLimitStatus(current, max)

  return (
    <span
      aria-live="polite"
      className={cn(
        "text-caption-12 font-medium tabular-nums transition-colors select-none",
        status === "default" && "text-text-muted",
        status === "approaching" && "text-status-pending",
        (status === "reached" || status === "exceeded") &&
          "text-status-rejected",
        className
      )}
      {...props}
    >
      {formatCharacterCount(current, max)}
    </span>
  )
}

export interface InputProps extends Omit<React.ComponentProps<"input">, "ref"> {
  ref?: React.Ref<HTMLInputElement>
  invalid?: boolean
  wrapperClassName?: string
  maxLength?: number
  showCount?: boolean
  preventOverflow?: boolean
  onMaxLengthExceeded?: (currentLength: number, maxLength: number) => void
}

export function InputGroupInput({
  ref: forwardedRef,
  id,
  disabled,
  readOnly,
  required,
  invalid,
  className,
  "aria-describedby": ariaDescribedBy,
  maxLength,
  preventOverflow = true,
  onMaxLengthExceeded,
  onChange,
  onKeyDown,
  onPaste,
  value,
  defaultValue,
  ...props
}: InputProps) {
  const field = useField()
  const group = useInputGroup()

  const isInvalid = invalid ?? group?.invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? group?.disabled ?? field?.disabled ?? false
  const isReadOnly = readOnly ?? group?.readOnly ?? field?.readOnly ?? false
  const isRequired = required ?? field?.required ?? false

  const internalRef = React.useRef<HTMLInputElement | null>(null)

  const [internalValue, setInternalValue] = React.useState<string>(() =>
    value !== undefined
      ? String(value)
      : defaultValue !== undefined
        ? String(defaultValue)
        : ""
  )

  const actualValue = value !== undefined ? String(value) : internalValue
  const currentLength = getCharacterCount(actualValue)

  React.useEffect(() => {
    group?.setLimitState(currentLength, maxLength)
  }, [group, currentLength, maxLength])

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      internalRef.current = node
      if (group) {
        group.inputRef.current = node
      }
      if (typeof forwardedRef === "function") {
        forwardedRef(node)
      } else if (forwardedRef && "current" in forwardedRef) {
        ;(forwardedRef as React.RefObject<HTMLInputElement | null>).current =
          node
      }
    },
    [forwardedRef, group]
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let nextVal = e.target.value
    if (maxLength !== undefined) {
      if (preventOverflow && nextVal.length > maxLength) {
        nextVal = clampMaxLength(nextVal, maxLength)
        e.target.value = nextVal
        onMaxLengthExceeded?.(nextVal.length, maxLength)
      } else if (!preventOverflow && nextVal.length > maxLength) {
        onMaxLengthExceeded?.(nextVal.length, maxLength)
      }
    }
    setInternalValue(nextVal)
    onChange?.(e)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    if (
      e.defaultPrevented ||
      maxLength === undefined ||
      !preventOverflow ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.key.length !== 1
    ) {
      return
    }

    const input = e.currentTarget
    const selectionLength =
      (input.selectionEnd ?? 0) - (input.selectionStart ?? 0)
    if (selectionLength === 0 && input.value.length >= maxLength) {
      onMaxLengthExceeded?.(input.value.length, maxLength)
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(e)
    if (maxLength === undefined) return

    const pastedText = e.clipboardData.getData("text")
    const input = e.currentTarget
    const selectionLength =
      (input.selectionEnd ?? 0) - (input.selectionStart ?? 0)
    const projectedLength =
      input.value.length - selectionLength + pastedText.length
    if (projectedLength > maxLength) {
      onMaxLengthExceeded?.(projectedLength, maxLength)
    }
  }

  const resolvedDescribedBy =
    ariaDescribedBy ?? field?.errorId ?? field?.descriptionId

  return (
    <BaseInput
      ref={setRefs}
      id={id ?? field?.controlId}
      disabled={isDisabled}
      readOnly={isReadOnly}
      required={isRequired}
      maxLength={preventOverflow ? maxLength : undefined}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      aria-invalid={isInvalid ? "true" : undefined}
      aria-required={isRequired ? "true" : undefined}
      aria-readonly={isReadOnly ? "true" : undefined}
      aria-describedby={resolvedDescribedBy}
      className={cn(
        "h-full w-full flex-1 border-none bg-transparent p-0 font-sans text-body-14 text-text caret-brand outline-none selection:bg-brand-soft placeholder:text-text-muted focus:ring-0 focus:outline-none disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export type InputGroupComponent = typeof InputGroupRoot & {
  Prefix: typeof InputGroupPrefix
  Suffix: typeof InputGroupSuffix
  Input: typeof InputGroupInput
  Counter: typeof InputGroupCounter
}

export const InputGroup: InputGroupComponent = Object.assign(InputGroupRoot, {
  Prefix: InputGroupPrefix,
  Suffix: InputGroupSuffix,
  Input: InputGroupInput,
  Counter: InputGroupCounter,
})

export function Input({
  ref,
  wrapperClassName,
  className,
  showCount,
  maxLength,
  value,
  defaultValue,
  onChange,
  onMaxLengthExceeded,
  preventOverflow = true,
  ...props
}: InputProps) {
  const [internalValue, setInternalValue] = React.useState<string>(() =>
    value !== undefined
      ? String(value)
      : defaultValue !== undefined
        ? String(defaultValue)
        : ""
  )

  const actualValue = value !== undefined ? String(value) : internalValue
  const currentLength = getCharacterCount(actualValue)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInternalValue(e.target.value)
    onChange?.(e)
  }

  return (
    <InputGroup
      invalid={props.invalid}
      disabled={props.disabled}
      readOnly={props.readOnly}
      className={wrapperClassName}
    >
      <InputGroup.Input
        ref={ref}
        className={className}
        maxLength={maxLength}
        preventOverflow={preventOverflow}
        onMaxLengthExceeded={onMaxLengthExceeded}
        onChange={handleChange}
        value={value}
        defaultValue={defaultValue}
        {...props}
      />
      {showCount && maxLength !== undefined ? (
        <InputGroup.Suffix>
          <InputGroup.Counter current={currentLength} max={maxLength} />
        </InputGroup.Suffix>
      ) : null}
    </InputGroup>
  )
}
