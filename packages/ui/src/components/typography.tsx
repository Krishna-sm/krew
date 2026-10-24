import type { ColorName, typography } from "@krew/tokens"
import * as React from "react"
import { cn } from "../lib/utils"

export type TypographyVariant = keyof typeof typography
export type TypographyColor = ColorName

const VARIANT_CLASSES: Record<TypographyVariant, string> = {
  "display-28": "text-display-28",
  "heading-20": "text-heading-20",
  "subhead-16": "text-subhead-16",
  "body-14": "text-body-14",
  "body-14-medium": "text-body-14-medium",
  "caption-12": "text-caption-12",
  "caption-12-medium": "text-caption-12-medium",
}

const COLOR_CLASSES: Record<ColorName, string> = {
  brand: "text-brand",
  "brand-text": "text-brand-text",
  "brand-strong": "text-brand-strong",
  "brand-soft": "text-brand-soft",
  bg: "text-bg",
  surface: "text-surface",
  text: "text-text",
  "text-muted": "text-text-muted",
  border: "text-border",
  "module-attendance": "text-module-attendance",
  "module-attendance-soft": "text-module-attendance-soft",
  "module-leave": "text-module-leave",
  "module-leave-soft": "text-module-leave-soft",
  "module-feedback": "text-module-feedback",
  "module-feedback-soft": "text-module-feedback-soft",
  "module-kudos": "text-module-kudos",
  "module-kudos-soft": "text-module-kudos-soft",
  "status-approved": "text-status-approved",
  "status-approved-bg": "text-status-approved-bg",
  "status-pending": "text-status-pending",
  "status-pending-bg": "text-status-pending-bg",
  "status-rejected": "text-status-rejected",
  "status-rejected-bg": "text-status-rejected-bg",
  "status-upcoming": "text-status-upcoming",
  "status-upcoming-bg": "text-status-upcoming-bg",
  "status-half-day": "text-status-half-day",
  "status-half-day-bg": "text-status-half-day-bg",
  "status-late": "text-status-late",
  "status-late-bg": "text-status-late-bg",
  "status-absent": "text-status-absent",
  "status-absent-bg": "text-status-absent-bg",
  "status-holiday": "text-status-holiday",
  "status-holiday-bg": "text-status-holiday-bg",
}

const DEFAULT_TAG_MAP: Record<TypographyVariant, React.ElementType> = {
  "display-28": "h1",
  "heading-20": "h2",
  "subhead-16": "h3",
  "body-14": "p",
  "body-14-medium": "p",
  "caption-12": "span",
  "caption-12-medium": "span",
}

type TypographyOwnProps<E extends React.ElementType = React.ElementType> = {
  as?: E
  variant?: TypographyVariant
  color?: TypographyColor
  className?: string
  children?: React.ReactNode
}

export type TypographyProps<E extends React.ElementType = "p"> =
  TypographyOwnProps<E> &
    Omit<React.ComponentPropsWithRef<E>, keyof TypographyOwnProps<E>>

export function Typography<E extends React.ElementType = "p">({
  as,
  variant = "body-14",
  color = "text",
  className,
  children,
  ...restProps
}: TypographyProps<E>) {
  const Component = as || DEFAULT_TAG_MAP[variant] || "p"

  return (
    <Component
      className={cn(
        "font-sans",
        VARIANT_CLASSES[variant],
        color ? COLOR_CLASSES[color] : undefined,
        className
      )}
      {...restProps}
    >
      {children}
    </Component>
  )
}
