import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
} from "@krew/ui-shared/button"
import * as React from "react"
import { cn } from "../lib/utils"

export { BUTTON_SIZES, BUTTON_VARIANTS }
export type { ButtonSize, ButtonVariant }

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-strong text-surface hover:opacity-90 active:scale-[0.98] active:opacity-85 disabled:bg-border disabled:text-text-muted disabled:opacity-50",
  secondary:
    "bg-surface text-text border border-border hover:bg-bg active:scale-[0.98] active:opacity-85 disabled:bg-border disabled:text-text-muted disabled:opacity-50 disabled:border-transparent",
  ghost:
    "bg-transparent text-brand-text hover:bg-brand-soft active:scale-[0.98] active:opacity-85 disabled:bg-transparent disabled:text-text-muted disabled:opacity-50",
  destructive:
    "bg-status-rejected-bg text-status-rejected hover:opacity-90 active:scale-[0.98] active:opacity-85 disabled:bg-border disabled:text-text-muted disabled:opacity-50",
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 py-2 gap-1.5 text-caption-12-medium",
  md: "h-11 px-[18px] py-2.5 gap-2 text-body-14-medium",
  lg: "h-[52px] px-6 py-3.5 gap-2.5 text-subhead-16",
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  children?: React.ReactNode
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      type = "button",
      className,
      children,
      ...props
    },
    ref
  ) {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading ? "true" : undefined}
        aria-disabled={isDisabled ? "true" : undefined}
        className={cn(
          "relative inline-flex items-center justify-center rounded-button font-sans font-medium select-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          isDisabled && "pointer-events-none cursor-not-allowed",
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = "Button"
