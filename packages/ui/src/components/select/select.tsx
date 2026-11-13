import { Select as BaseSelect } from "@base-ui/react/select"
import * as React from "react"

import { useField } from "../../hooks/use-field"
import { cn } from "../../lib/utils"
import { Icon } from "../icon"

export interface SelectOptionProps {
  value: string
  label?: string
  disabled?: boolean
  className?: string
  children: React.ReactNode
}

export function SelectOption({
  value,
  label,
  disabled = false,
  className,
  children,
}: SelectOptionProps) {
  return (
    <BaseSelect.Item
      value={value}
      label={label}
      disabled={disabled}
      className={cn(
        "relative flex h-10 w-full cursor-pointer items-center rounded-button px-3 text-body-14 text-text transition-colors outline-none select-none",
        "data-highlighted:bg-brand-soft data-highlighted:text-brand-text",
        "data-selected:font-medium data-selected:text-brand-text",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
    >
      <BaseSelect.ItemText className="flex min-w-0 flex-1 items-center">
        {children}
      </BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="ml-auto shrink-0 pl-2 text-brand">
        <Icon name="Check" size="sm" color="brand" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  )
}

export interface SelectProps {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  id?: string
  name?: string
  className?: string
  triggerClassName?: string
  popupClassName?: string
  modal?: boolean
  renderValue?: (value: string | null) => React.ReactNode
  "aria-label"?: string
  "aria-describedby"?: string
  children?: React.ReactNode
}

export function Select({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  placeholder = "Select",
  disabled,
  invalid,
  required,
  id,
  name,
  className,
  triggerClassName,
  popupClassName,
  modal,
  renderValue,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  children,
}: SelectProps) {
  const field = useField()

  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const resolvedId = id ?? field?.controlId
  const resolvedDescribedBy =
    ariaDescribedBy ?? field?.errorId ?? field?.descriptionId

  const handleValueChange = React.useCallback(
    (nextVal: unknown) => {
      if (typeof nextVal === "string") {
        onValueChange?.(nextVal)
      } else if (nextVal === null || nextVal === undefined) {
        onValueChange?.("")
      }
    },
    [onValueChange]
  )

  return (
    <div className={cn("relative w-full", className)}>
      <BaseSelect.Root
        value={value ?? (value === null ? null : undefined)}
        defaultValue={
          defaultValue ?? (defaultValue === null ? null : undefined)
        }
        onValueChange={handleValueChange}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={isDisabled}
        required={isRequired}
        name={name}
        id={resolvedId}
        modal={modal}
      >
        <BaseSelect.Trigger
          aria-invalid={isInvalid ? "true" : undefined}
          aria-required={isRequired ? "true" : undefined}
          aria-describedby={resolvedDescribedBy}
          aria-label={ariaLabel ?? (field ? undefined : placeholder)}
          className={cn(
            "group relative flex h-12 w-full cursor-pointer flex-row items-center justify-between gap-2 rounded-button border border-border bg-surface px-4 text-left font-sans text-body-14 text-text transition-colors",
            !isDisabled && !isInvalid && "hover:border-text-muted/40",
            !isDisabled &&
              "focus-visible:border-brand focus-visible:ring-[0.5px] focus-visible:ring-brand focus-visible:outline-none",
            isInvalid &&
              "border-status-rejected ring-[0.5px] ring-status-rejected",
            isDisabled && "cursor-not-allowed bg-bg opacity-50",
            triggerClassName
          )}
        >
          <BaseSelect.Value
            placeholder={placeholder}
            className="flex-1 truncate font-sans text-body-14 text-text"
          >
            {renderValue
              ? (val) => {
                  if (val === undefined || val === null || val === "") {
                    return placeholder
                  }
                  return renderValue(val as string)
                }
              : undefined}
          </BaseSelect.Value>
          <BaseSelect.Icon className="flex shrink-0 items-center justify-center text-text-muted">
            <Icon
              name="CaretDown"
              size="sm"
              color="text-muted"
              className="transition-transform duration-200 group-data-popup-open:rotate-180"
            />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>

        <BaseSelect.Portal>
          <BaseSelect.Positioner
            side="bottom"
            align="start"
            sideOffset={4}
            alignItemWithTrigger={false}
            className="z-50"
          >
            <BaseSelect.Popup
              className={cn(
                "max-h-60 min-w-(--anchor-width) overflow-y-auto rounded-card border border-border bg-surface p-1 shadow-lg outline-none",
                popupClassName
              )}
            >
              <BaseSelect.List
                aria-label={ariaLabel ?? (field ? undefined : placeholder)}
                aria-labelledby={field ? field.labelId : undefined}
                className="flex flex-col gap-0.5"
              >
                {children}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </div>
  )
}
