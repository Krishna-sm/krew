import { Switch as BaseSwitch } from "@base-ui/react/switch"
import * as React from "react"
import { cn } from "../../lib/utils"

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  name?: string
  value?: string
  id?: string
  className?: string
  testID?: string
  accessibilityLabel?: string
  accessibilityHint?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  ref?: React.Ref<HTMLElement>
}

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  name,
  value = "on",
  id,
  className,
  testID,
  accessibilityLabel,
  accessibilityHint,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ref,
}: SwitchProps) {
  const handleCheckedChange = React.useCallback(
    (nextChecked: boolean) => {
      onCheckedChange?.(nextChecked)
    },
    [onCheckedChange]
  )

  return (
    <BaseSwitch.Root
      ref={ref}
      id={id}
      name={name}
      value={value}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange ? handleCheckedChange : undefined}
      disabled={disabled}
      data-testid={testID}
      aria-label={accessibilityLabel ?? ariaLabel}
      aria-description={accessibilityHint}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      className={cn(
        "group relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out outline-none select-none",
        "bg-border data-[checked]:bg-brand-strong",
        "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className
      )}
    >
      <BaseSwitch.Thumb
        className={cn(
          "pointer-events-none block size-5 rounded-full bg-surface shadow-xs transition-transform duration-200 ease-in-out",
          "data-[checked]:translate-x-5 data-[unchecked]:translate-x-0"
        )}
      />
    </BaseSwitch.Root>
  )
}
