import * as React from "react"
import { cn } from "../../lib/utils"
import { Button } from "../button"
import { Icon } from "../icon"
import { InputGroup } from "../input"

export interface SearchProps extends Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue"
> {
  value: string
  onClear: () => void
  clearLabel?: string
  wrapperClassName?: string
}

export function Search({
  value,
  onClear,
  clearLabel = "Clear search",
  wrapperClassName,
  className,
  disabled,
  onKeyDown,
  ...props
}: SearchProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || e.key !== "Escape" || value === "") return
    e.preventDefault()
    onClear()
  }

  return (
    <InputGroup
      role="search"
      disabled={disabled}
      className={cn("rounded-chip px-5", wrapperClassName)}
    >
      <InputGroup.Prefix>
        <Icon name="Search" size="md" color="text-muted" />
      </InputGroup.Prefix>
      <InputGroup.Input
        type="search"
        value={value}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        className={cn(
          "text-subhead-16 font-normal [&::-webkit-search-cancel-button]:appearance-none",
          className
        )}
        {...props}
      />
      {value !== "" && !disabled ? (
        <InputGroup.Suffix inset="button">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            aria-label={clearLabel}
            className="size-8 rounded-chip p-0"
          >
            <Icon name="X" size="sm" color="text-muted" />
          </Button>
        </InputGroup.Suffix>
      ) : null}
    </InputGroup>
  )
}
