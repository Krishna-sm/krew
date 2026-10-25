import * as React from "react"
import {
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native"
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

export interface CardHeaderProps extends ViewProps {
  className?: string
  testID?: string
  children?: React.ReactNode
}

function CardHeader({
  className,
  style,
  testID = "card-header",
  children,
  ...props
}: CardHeaderProps) {
  const combinedClassName = ["flex-col gap-1", className]
    .filter(Boolean)
    .join(" ")

  return (
    <View
      testID={testID}
      className={combinedClassName}
      style={style}
      {...props}
    >
      {children}
    </View>
  )
}
CardHeader.__cardSubcomponent = "header" as const

export interface CardTitleProps {
  variant?: "heading-20" | "subhead-16"
  color?: TypographyColor
  className?: string
  testID?: string
  children?: React.ReactNode
}

function CardTitle({
  variant = "heading-20",
  color = "text",
  className,
  testID = "card-title",
  children,
  ...props
}: CardTitleProps) {
  return (
    <Typography
      variant={variant}
      color={color}
      className={className}
      testID={testID}
      {...props}
    >
      {children}
    </Typography>
  )
}
CardTitle.__cardSubcomponent = "title" as const

export interface CardDescriptionProps {
  variant?: TypographyVariant
  color?: TypographyColor
  className?: string
  testID?: string
  children?: React.ReactNode
}

function CardDescription({
  variant = "caption-12",
  color = "text-muted",
  className,
  testID = "card-description",
  children,
  ...props
}: CardDescriptionProps) {
  return (
    <Typography
      variant={variant}
      color={color}
      className={className}
      testID={testID}
      {...props}
    >
      {children}
    </Typography>
  )
}
CardDescription.__cardSubcomponent = "description" as const

export interface CardContentProps extends ViewProps {
  className?: string
  testID?: string
  children?: React.ReactNode
}

function CardContent({
  className,
  style,
  testID = "card-content",
  children,
  ...props
}: CardContentProps) {
  const combinedClassName = ["flex-1", className].filter(Boolean).join(" ")

  return (
    <View
      testID={testID}
      className={combinedClassName}
      style={style}
      {...props}
    >
      {children}
    </View>
  )
}
CardContent.__cardSubcomponent = "content" as const

export interface CardFooterProps extends ViewProps {
  className?: string
  testID?: string
  children?: React.ReactNode
}

function CardFooter({
  className,
  style,
  testID = "card-footer",
  children,
  ...props
}: CardFooterProps) {
  const combinedClassName = ["flex-row items-center gap-2 pt-1", className]
    .filter(Boolean)
    .join(" ")

  return (
    <View
      testID={testID}
      className={combinedClassName}
      style={style}
      {...props}
    >
      {children}
    </View>
  )
}
CardFooter.__cardSubcomponent = "footer" as const

export interface CardProps extends ViewProps {
  variant?: CardVariant
  padding?: CardPadding
  className?: string
  testID?: string
  style?: StyleProp<ViewStyle>
  children?: React.ReactNode
}

function CardRoot({
  variant = "base",
  padding = "md",
  className,
  testID = "card-root",
  style,
  children,
  ...props
}: CardProps) {
  const variantClass = CARD_VARIANT_CLASSES[variant]
  const paddingClass = CARD_PADDING_CLASSES[padding]

  const combinedClassName = [
    "rounded-card border flex-col gap-3",
    variantClass,
    paddingClass,
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View
      testID={testID}
      className={combinedClassName}
      style={style}
      {...props}
    >
      {children}
    </View>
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
