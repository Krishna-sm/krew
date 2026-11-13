import {
  CARD_PADDING_CLASSES,
  CARD_VARIANT_CLASSES,
  type CardPadding,
  type CardVariant,
} from "@krew/ui-shared/card"
import * as React from "react"

import { cn } from "../../lib/utils"
import {
  Typography,
  type TypographyColor,
  type TypographyVariant,
} from "../typography"

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      {children}
    </div>
  )
}

export interface CardTitleProps extends Omit<
  React.HTMLAttributes<HTMLHeadingElement>,
  "color"
> {
  variant?: "heading-20" | "subhead-16"
  color?: TypographyColor
  as?: React.ElementType
  className?: string
}

function CardTitle({
  variant = "heading-20",
  color = "text",
  as = "h3",
  className,
  children,
  ...props
}: CardTitleProps) {
  return (
    <Typography
      as={as}
      variant={variant}
      color={color}
      className={cn("font-semibold tracking-tight", className)}
      {...props}
    >
      {children}
    </Typography>
  )
}

export interface CardDescriptionProps extends Omit<
  React.HTMLAttributes<HTMLParagraphElement>,
  "color"
> {
  variant?: TypographyVariant
  color?: TypographyColor
  as?: React.ElementType
  className?: string
}

function CardDescription({
  variant = "caption-12",
  color = "text-muted",
  as = "p",
  className,
  children,
  ...props
}: CardDescriptionProps) {
  return (
    <Typography
      as={as}
      variant={variant}
      color={color}
      className={cn("leading-relaxed", className)}
      {...props}
    >
      {children}
    </Typography>
  )
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div className={cn("flex-1", className)} {...props}>
      {children}
    </div>
  )
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div className={cn("flex items-center gap-2 pt-1", className)} {...props}>
      {children}
    </div>
  )
}

export interface CardProps extends React.ComponentProps<"div"> {
  variant?: CardVariant
  padding?: CardPadding
}

function CardRoot({
  ref,
  variant = "base",
  padding = "md",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-3 rounded-card border transition-colors",
        CARD_VARIANT_CLASSES[variant],
        CARD_PADDING_CLASSES[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export type CardComponent = typeof CardRoot & {
  Header: typeof CardHeader
  Title: typeof CardTitle
  Description: typeof CardDescription
  Content: typeof CardContent
  Footer: typeof CardFooter
}

export const Card: CardComponent = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
})
