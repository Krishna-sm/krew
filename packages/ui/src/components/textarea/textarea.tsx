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

export interface TextareaProps extends Omit<
  React.ComponentProps<"textarea">,
  "ref"
> {
  ref?: React.Ref<HTMLTextAreaElement>
  invalid?: boolean
  wrapperClassName?: string
  maxLength?: number
  showCount?: boolean
  preventOverflow?: boolean
  autoResize?: boolean
  resize?: "none" | "vertical" | "horizontal" | "both"
  onMaxLengthExceeded?: (currentLength: number, maxLength: number) => void
  "data-state"?: string
}

export function Textarea({
  ref: forwardedRef,
  id,
  disabled,
  readOnly,
  required,
  invalid,
  className,
  wrapperClassName,
  rows = 4,
  maxLength,
  showCount,
  preventOverflow = true,
  autoResize = false,
  resize = "none",
  onMaxLengthExceeded,
  onChange,
  onKeyDown,
  onPaste,
  onMouseDown,
  value,
  defaultValue,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextareaProps) {
  const field = useField()
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)

  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isReadOnly = readOnly ?? field?.readOnly ?? false
  const isRequired = required ?? field?.required ?? false

  const [internalValue, setInternalValue] = React.useState<string>(() =>
    value !== undefined
      ? String(value)
      : defaultValue !== undefined
        ? String(defaultValue)
        : ""
  )

  const actualValue = value !== undefined ? String(value) : internalValue
  const currentLength = getCharacterCount(actualValue)

  const setRefs = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      textareaRef.current = node
      if (typeof forwardedRef === "function") {
        forwardedRef(node)
      } else if (forwardedRef && "current" in forwardedRef) {
        ;(forwardedRef as React.RefObject<HTMLTextAreaElement | null>).current =
          node
      }
    },
    [forwardedRef]
  )

  const adjustHeight = React.useCallback(() => {
    if (!autoResize) return
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }, [autoResize])

  React.useEffect(() => {
    adjustHeight()
  }, [adjustHeight, actualValue])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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
    adjustHeight()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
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

    const textarea = e.currentTarget
    const selectionLength =
      (textarea.selectionEnd ?? 0) - (textarea.selectionStart ?? 0)
    if (selectionLength === 0 && textarea.value.length >= maxLength) {
      onMaxLengthExceeded?.(textarea.value.length, maxLength)
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    onPaste?.(e)
    if (maxLength === undefined) return

    const pastedText = e.clipboardData.getData("text")
    const textarea = e.currentTarget
    const selectionLength =
      (textarea.selectionEnd ?? 0) - (textarea.selectionStart ?? 0)
    const projectedLength =
      textarea.value.length - selectionLength + pastedText.length
    if (projectedLength > maxLength) {
      onMaxLengthExceeded?.(projectedLength, maxLength)
    }
  }

  const handleWrapperMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented) return

    const target = e.target as HTMLElement | null
    if (target?.closest("button, a, input, textarea, select, [role=button]")) {
      return
    }

    e.preventDefault()
    textareaRef.current?.focus()
  }

  const resolvedDescribedBy =
    ariaDescribedBy ?? field?.errorId ?? field?.descriptionId

  const limitStatus = getCharacterLimitStatus(currentLength, maxLength)

  const resizeClass =
    resize === "vertical"
      ? "resize-y"
      : resize === "horizontal"
        ? "resize-x"
        : resize === "both"
          ? "resize"
          : "resize-none"

  return (
    <div
      data-invalid={isInvalid ? "true" : undefined}
      data-disabled={isDisabled ? "true" : undefined}
      data-readonly={isReadOnly ? "true" : undefined}
      onMouseDown={handleWrapperMouseDown}
      className={cn(
        "relative flex w-full flex-col min-h-[100px] rounded-button border border-border bg-surface px-4 py-3 transition-colors",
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
        wrapperClassName
      )}
    >
      <BaseInput
        render={(controlProps) => (
          <textarea
            {...controlProps}
            {...props}
            ref={setRefs}
            id={id ?? field?.controlId ?? controlProps.id}
            rows={rows}
            disabled={isDisabled}
            readOnly={isReadOnly}
            required={isRequired}
            maxLength={preventOverflow ? maxLength : undefined}
            value={value}
            defaultValue={defaultValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onMouseDown={onMouseDown}
            aria-invalid={isInvalid ? "true" : undefined}
            aria-required={isRequired ? "true" : undefined}
            aria-readonly={isReadOnly ? "true" : undefined}
            aria-describedby={resolvedDescribedBy}
            className={cn(
              "w-full flex-1 border-none bg-transparent p-0 font-sans text-body-14 text-text caret-brand outline-none selection:bg-brand-soft placeholder:text-text-muted focus:outline-none focus:ring-0 disabled:cursor-not-allowed",
              resizeClass,
              className
            )}
          />
        )}
      />
      {showCount && maxLength !== undefined ? (
        <div className="flex shrink-0 select-none items-center justify-end pt-1.5">
          <span
            aria-live="polite"
            className={cn(
              "text-caption-12 font-medium tabular-nums transition-colors",
              limitStatus === "default" && "text-text-muted",
              limitStatus === "approaching" && "text-status-pending",
              (limitStatus === "reached" || limitStatus === "exceeded") &&
                "text-status-rejected"
            )}
          >
            {formatCharacterCount(currentLength, maxLength)}
          </span>
        </div>
      ) : null}
    </div>
  )
}
