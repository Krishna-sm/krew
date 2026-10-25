import * as React from "react"
import { cn } from "../lib/utils"
import {
  Typography,
  type TypographyColor,
  type TypographyVariant,
} from "./typography"

export type CardVariant = "base" | "highlight"
export type CardPadding = "none" | "sm" | "md" | "lg"

export const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  base: "bg-surface border-border",
  highlight: "bg-brand-soft border-brand/30",
}

export const CARD_PADDING_CLASSES: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
}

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
      className={cn("tracking-tight font-semibold", className)}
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

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  padding?: CardPadding
  className?: string
  children?: React.ReactNode
}

const CardRoot = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "base", padding = "md", className, children, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-card border transition-colors flex flex-col gap-3",
        CARD_VARIANT_CLASSES[variant],
        CARD_PADDING_CLASSES[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
})

export type CardComponent = React.ForwardRefExoticComponent<
  CardProps & React.RefAttributes<HTMLDivElement>
> & {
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
