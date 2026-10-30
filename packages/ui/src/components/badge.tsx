import type { ColorName } from "@krew/tokens"
import { BADGE_VARIANTS, type BadgeVariant } from "@krew/ui-shared/badge"
import * as React from "react"
import { cn } from "../lib/utils"
import { Icon, type IconName, type IconSize } from "./icon"
import { Typography } from "./typography"

export { BADGE_VARIANTS }
export type { BadgeVariant }

export const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-status-approved-bg text-status-approved",
  warning: "bg-status-pending-bg text-status-pending",
  danger: "bg-status-rejected-bg text-status-rejected",
  info: "bg-status-upcoming-bg text-status-upcoming",
  neutral: "bg-status-holiday-bg text-status-holiday",
}

export const BADGE_DOT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-status-approved",
  warning: "bg-status-pending",
  danger: "bg-status-rejected",
  info: "bg-status-upcoming",
  neutral: "bg-status-holiday",
}

const BADGE_TEXT_COLORS: Record<BadgeVariant, ColorName> = {
  success: "status-approved",
  warning: "status-pending",
  danger: "status-rejected",
  info: "status-upcoming",
  neutral: "status-holiday",
}

interface BadgeContextValue {
  variant: BadgeVariant
  textColor: ColorName
  dotClass: string
}

const BadgeContext = React.createContext<BadgeContextValue | null>(null)

function useBadgeContext(): BadgeContextValue {
  const context = React.useContext(BadgeContext)
  if (!context) {
    throw new Error("[Badge] Subcomponents must be used within a <Badge>.")
  }
  return context
}

export interface BadgeDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string
}

function BadgeDot({ className, ...props }: BadgeDotProps) {
  const context = useBadgeContext()
  return (
    <span
      className={cn(
        "h-1.5 w-1.5 rounded-full shrink-0",
        context.dotClass,
        className
      )}
      aria-hidden="true"
      {...props}
    />
  )
}

export interface BadgeLabelProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "color"
> {
  children?: React.ReactNode
  className?: string
}

function BadgeLabel({ className, children, ...props }: BadgeLabelProps) {
  const context = useBadgeContext()
  return (
    <Typography
      as="span"
      variant="caption-12-medium"
      color={context.textColor}
      className={cn("truncate font-medium leading-none", className)}
      {...props}
    >
      {children}
    </Typography>
  )
}

export interface BadgeIconProps {
  name: IconName
  size?: IconSize
  className?: string
}

function BadgeIcon({ name, size = 14, className }: BadgeIconProps) {
  useBadgeContext()

  return (
    <Icon
      name={name}
      size={size}
      color="currentColor"
      className={cn("shrink-0", className)}
      aria-hidden={true}
    />
  )
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children?: React.ReactNode
  className?: string
}

const BadgeRoot = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "neutral", className, children, ...props },
  ref
) {
  const contextValue = React.useMemo<BadgeContextValue>(
    () => ({
      variant,
      textColor: BADGE_TEXT_COLORS[variant],
      dotClass: BADGE_DOT_CLASSES[variant],
    }),
    [variant]
  )

  return (
    <BadgeContext.Provider value={contextValue}>
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 h-6 px-2 py-0.5 rounded-chip select-none",
          BADGE_VARIANT_CLASSES[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    </BadgeContext.Provider>
  )
})

export type BadgeComponent = React.ForwardRefExoticComponent<
  BadgeProps & React.RefAttributes<HTMLSpanElement>
> & {
  Dot: (props: BadgeDotProps) => React.ReactElement | null
  Label: (props: BadgeLabelProps) => React.ReactElement | null
  Icon: (props: BadgeIconProps) => React.ReactElement | null
}

export const Badge: BadgeComponent = Object.assign(BadgeRoot, {
  Dot: BadgeDot,
  Label: BadgeLabel,
  Icon: BadgeIcon,
})
