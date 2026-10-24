import type { ColorName, typography } from "@krew/tokens"
import { typography as typographyTokens } from "@krew/tokens"
import * as React from "react"
import {
  Text as RNText,
  StyleSheet,
  type TextProps as RNTextProps,
  type StyleProp,
  type TextStyle,
} from "react-native"

export type TypographyVariant = keyof typeof typography
export type TypographyColor = ColorName

export interface TypographyProps extends RNTextProps {
  variant?: TypographyVariant
  color?: TypographyColor
  className?: string
  style?: StyleProp<TextStyle>
  children?: React.ReactNode
}

export const variantStyles = StyleSheet.create({
  "display-28": {
    fontSize: typographyTokens["display-28"].fontSize,
    lineHeight: typographyTokens["display-28"].lineHeight,
    letterSpacing: typographyTokens["display-28"].letterSpacing,
    fontFamily: typographyTokens["display-28"].nativeFontFamily,
  },
  "heading-20": {
    fontSize: typographyTokens["heading-20"].fontSize,
    lineHeight: typographyTokens["heading-20"].lineHeight,
    letterSpacing: typographyTokens["heading-20"].letterSpacing,
    fontFamily: typographyTokens["heading-20"].nativeFontFamily,
  },
  "subhead-16": {
    fontSize: typographyTokens["subhead-16"].fontSize,
    lineHeight: typographyTokens["subhead-16"].lineHeight,
    letterSpacing: typographyTokens["subhead-16"].letterSpacing,
    fontFamily: typographyTokens["subhead-16"].nativeFontFamily,
  },
  "body-14": {
    fontSize: typographyTokens["body-14"].fontSize,
    lineHeight: typographyTokens["body-14"].lineHeight,
    letterSpacing: typographyTokens["body-14"].letterSpacing,
    fontFamily: typographyTokens["body-14"].nativeFontFamily,
  },
  "body-14-medium": {
    fontSize: typographyTokens["body-14-medium"].fontSize,
    lineHeight: typographyTokens["body-14-medium"].lineHeight,
    letterSpacing: typographyTokens["body-14-medium"].letterSpacing,
    fontFamily: typographyTokens["body-14-medium"].nativeFontFamily,
  },
  "caption-12": {
    fontSize: typographyTokens["caption-12"].fontSize,
    lineHeight: typographyTokens["caption-12"].lineHeight,
    letterSpacing: typographyTokens["caption-12"].letterSpacing,
    fontFamily: typographyTokens["caption-12"].nativeFontFamily,
  },
  "caption-12-medium": {
    fontSize: typographyTokens["caption-12-medium"].fontSize,
    lineHeight: typographyTokens["caption-12-medium"].lineHeight,
    letterSpacing: typographyTokens["caption-12-medium"].letterSpacing,
    fontFamily: typographyTokens["caption-12-medium"].nativeFontFamily,
  },
})

export const COLOR_TEXT_CLASSES: Record<ColorName, string> = {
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

export function Typography({
  variant = "body-14",
  color = "text",
  style,
  className,
  children,
  ...props
}: TypographyProps) {
  const variantStyle = variantStyles[variant]
  const colorClass = color ? COLOR_TEXT_CLASSES[color] : undefined
  const combinedClassName = [colorClass, className].filter(Boolean).join(" ")

  return (
    <RNText
      className={combinedClassName}
      style={[variantStyle, style]}
      {...props}
    >
      {children}
    </RNText>
  )
}
