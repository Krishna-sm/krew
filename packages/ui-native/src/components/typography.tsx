import { COLOR_TEXT_CLASSES } from "@krew/ui-shared/color"
import { typography, type ColorName } from "@krew/ui-shared/tokens"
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

const variantStyles = StyleSheet.create({
  "display-28": {
    fontSize: typography["display-28"].fontSize,
    lineHeight: typography["display-28"].lineHeight,
    letterSpacing: typography["display-28"].letterSpacing,
    fontFamily: typography["display-28"].nativeFontFamily,
  },
  "heading-20": {
    fontSize: typography["heading-20"].fontSize,
    lineHeight: typography["heading-20"].lineHeight,
    letterSpacing: typography["heading-20"].letterSpacing,
    fontFamily: typography["heading-20"].nativeFontFamily,
  },
  "subhead-16": {
    fontSize: typography["subhead-16"].fontSize,
    lineHeight: typography["subhead-16"].lineHeight,
    letterSpacing: typography["subhead-16"].letterSpacing,
    fontFamily: typography["subhead-16"].nativeFontFamily,
  },
  "body-14": {
    fontSize: typography["body-14"].fontSize,
    lineHeight: typography["body-14"].lineHeight,
    letterSpacing: typography["body-14"].letterSpacing,
    fontFamily: typography["body-14"].nativeFontFamily,
  },
  "body-14-medium": {
    fontSize: typography["body-14-medium"].fontSize,
    lineHeight: typography["body-14-medium"].lineHeight,
    letterSpacing: typography["body-14-medium"].letterSpacing,
    fontFamily: typography["body-14-medium"].nativeFontFamily,
  },
  "caption-12": {
    fontSize: typography["caption-12"].fontSize,
    lineHeight: typography["caption-12"].lineHeight,
    letterSpacing: typography["caption-12"].letterSpacing,
    fontFamily: typography["caption-12"].nativeFontFamily,
  },
  "caption-12-medium": {
    fontSize: typography["caption-12-medium"].fontSize,
    lineHeight: typography["caption-12-medium"].lineHeight,
    letterSpacing: typography["caption-12-medium"].letterSpacing,
    fontFamily: typography["caption-12-medium"].nativeFontFamily,
  },
})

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
