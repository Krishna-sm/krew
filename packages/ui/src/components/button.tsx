import * as React from "react"
import { cn } from "../lib/utils"
import { Icon, type IconName, type IconSize } from "./icon"
import {
  Typography,
  type TypographyColor,
  type TypographyVariant,
} from "./typography"

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive"
export type ButtonSize = "sm" | "md" | "lg"

export const BUTTON_ICON_SIZES: Record<ButtonSize, number> = {
  sm: 20,
  md: 20,
  lg: 22,
}

export const BUTTON_TYPOGRAPHY_VARIANTS: Record<ButtonSize, TypographyVariant> =
  {
    sm: "caption-12-medium",
    md: "body-14-medium",
    lg: "subhead-16",
  }

const BUTTON_LABEL_COLORS: Record<ButtonVariant, TypographyColor> = {
  primary: "surface",
  secondary: "text",
  ghost: "brand-text",
  destructive: "status-rejected",
}

interface ButtonContextValue {
  variant: ButtonVariant
  size: ButtonSize
  disabled: boolean
  loading: boolean
}

const ButtonContext = React.createContext<ButtonContextValue | null>(null)

function useButtonContext(): ButtonContextValue {
  const context = React.useContext(ButtonContext)
  if (!context) {
    throw new Error("[Button] Subcomponents must be used within a <Button>.")
  }
  return context
}

export interface ButtonLabelProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "color"
> {
  children?: React.ReactNode
}

function ButtonLabel({ className, children, ...props }: ButtonLabelProps) {
  const context = useButtonContext()
  const typographyVariant = BUTTON_TYPOGRAPHY_VARIANTS[context.size]
  const labelColor: TypographyColor = context.disabled
    ? "text-muted"
    : BUTTON_LABEL_COLORS[context.variant]

  return (
    <Typography
      as="span"
      variant={typographyVariant}
      color={labelColor}
      className={cn(
        "truncate font-medium",
        context.variant === "primary" && !context.disabled && "dark:text-bg",
        className
      )}
      {...props}
    >
      {children}
    </Typography>
  )
}

export interface ButtonIconProps {
  name: IconName
  size?: IconSize
  className?: string
}

function ButtonIcon({ name, size, className }: ButtonIconProps) {
  const context = useButtonContext()
  const resolvedSize = size ?? BUTTON_ICON_SIZES[context.size]

  return (
    <Icon
      name={name}
      size={resolvedSize}
      color="currentColor"
      className={cn("shrink-0", className)}
      aria-hidden={true}
    />
  )
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-strong text-surface dark:text-bg hover:opacity-90 active:scale-[0.98] active:opacity-85 disabled:bg-border disabled:text-text-muted disabled:opacity-50",
  secondary:
    "bg-surface text-text border border-border hover:bg-bg active:scale-[0.98] active:opacity-85 disabled:bg-border disabled:text-text-muted disabled:opacity-50 disabled:border-transparent",
  ghost:
    "bg-transparent text-brand-text hover:bg-brand-soft active:scale-[0.98] active:opacity-85 disabled:bg-transparent disabled:text-text-muted disabled:opacity-50",
  destructive:
    "bg-status-rejected-bg text-status-rejected hover:opacity-90 active:scale-[0.98] active:opacity-85 disabled:bg-border disabled:text-text-muted disabled:opacity-50",
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 py-2 gap-1.5",
  md: "h-11 px-[18px] py-2.5 gap-2",
  lg: "h-[52px] px-6 py-3.5 gap-2.5",
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  children?: React.ReactNode
}

const ButtonRoot = React.forwardRef<HTMLButtonElement, ButtonProps>(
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
    const contextValue = React.useMemo(
      () => ({ variant, size, disabled: isDisabled, loading }),
      [variant, size, isDisabled, loading]
    )

    return (
      <ButtonContext.Provider value={contextValue}>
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
      </ButtonContext.Provider>
    )
  }
)

export type ButtonComponent = React.ForwardRefExoticComponent<
  ButtonProps & React.RefAttributes<HTMLButtonElement>
> & {
  Label: (props: ButtonLabelProps) => React.ReactElement | null
  Icon: (props: ButtonIconProps) => React.ReactElement | null
}

export const Button: ButtonComponent = Object.assign(ButtonRoot, {
  Label: ButtonLabel,
  Icon: ButtonIcon,
})
