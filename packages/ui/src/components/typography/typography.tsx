import { COLOR_TEXT_CLASSES } from "@krew/ui-shared/color"
import { typography, type ColorName } from "@krew/ui-shared/tokens"
import * as React from "react"

import { cn } from "../../lib/utils"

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
  color,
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
        color ? COLOR_TEXT_CLASSES[color] : undefined,
        className
      )}
      {...restProps}
    >
      {children}
    </Component>
  )
}
