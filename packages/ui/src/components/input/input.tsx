import * as React from "react"
import { useField } from "../../hooks/use-field"
import { cn } from "../../lib/utils"

interface InputGroupContextValue {
  inputRef: React.RefObject<HTMLInputElement | null>
  invalid: boolean
  disabled: boolean
  readOnly: boolean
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

  const contextValue = React.useMemo<InputGroupContextValue>(
    () => ({
      inputRef,
      invalid: isInvalid,
      disabled: isDisabled,
      readOnly: isReadOnly,
    }),
    [isInvalid, isDisabled, isReadOnly]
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
        "flex shrink-0 select-none items-center justify-center text-body-14 text-text-muted",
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
        "flex shrink-0 select-none items-center justify-center text-body-14 text-text-muted",
        inset === "button" && "-mr-2.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface InputProps extends React.ComponentProps<"input"> {
  invalid?: boolean
  wrapperClassName?: string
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
  ...props
}: InputProps) {
  const field = useField()
  const group = useInputGroup()

  const isInvalid = invalid ?? group?.invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? group?.disabled ?? field?.disabled ?? false
  const isReadOnly = readOnly ?? group?.readOnly ?? field?.readOnly ?? false
  const isRequired = required ?? field?.required ?? false

  const internalRef = React.useRef<HTMLInputElement | null>(null)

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

  const resolvedDescribedBy =
    ariaDescribedBy ?? field?.errorId ?? field?.descriptionId

  return (
    <input
      ref={setRefs}
      id={id ?? field?.controlId}
      disabled={isDisabled}
      readOnly={isReadOnly}
      required={isRequired}
      aria-invalid={isInvalid ? "true" : undefined}
      aria-required={isRequired ? "true" : undefined}
      aria-readonly={isReadOnly ? "true" : undefined}
      aria-describedby={resolvedDescribedBy}
      className={cn(
        "h-full w-full flex-1 border-none bg-transparent p-0 font-sans text-body-14 text-text caret-brand outline-none selection:bg-brand-soft placeholder:text-text-muted focus:outline-none focus:ring-0 disabled:cursor-not-allowed",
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
}

export const InputGroup: InputGroupComponent = Object.assign(InputGroupRoot, {
  Prefix: InputGroupPrefix,
  Suffix: InputGroupSuffix,
  Input: InputGroupInput,
})

export function Input({
  ref,
  wrapperClassName,
  className,
  ...props
}: InputProps) {
  return (
    <InputGroup
      invalid={props.invalid}
      disabled={props.disabled}
      readOnly={props.readOnly}
      className={wrapperClassName}
    >
      <InputGroup.Input ref={ref} className={className} {...props} />
    </InputGroup>
  )
}
