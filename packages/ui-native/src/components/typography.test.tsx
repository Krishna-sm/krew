import { typography as typographyTokens } from "@krew/tokens"
import type * as React from "react"
import { describe, expect, it } from "vitest"
import {
  COLOR_TEXT_CLASSES,
  Typography,
  variantStyles,
  type TypographyVariant,
} from "./typography"

function renderNativeTypography(props: Parameters<typeof Typography>[0]) {
  return Typography(props) as React.ReactElement<{
    className?: string
    style?: [Record<string, unknown>, Record<string, unknown>?]
    children?: React.ReactNode
    numberOfLines?: number
    testID?: string
  }>
}

describe("Typography (Native)", () => {
  it("renders default body-14 variant with default text color class", () => {
    const element = renderNativeTypography({ children: "Mobile text" })

    expect(element.props.children).toBe("Mobile text")
    expect(element.props.className).toContain("text-text")

    const [style] = element.props.style!
    expect(style.fontSize).toBe(14)
    expect(style.lineHeight).toBe(20)
    expect(style.letterSpacing).toBe(0)
    expect(style.fontFamily).toBe("Outfit_400Regular")
  })

  it("supports all 7 typography scale variants matching tokens precisely", () => {
    const variants: TypographyVariant[] = [
      "display-28",
      "heading-20",
      "subhead-16",
      "body-14",
      "body-14-medium",
      "caption-12",
      "caption-12-medium",
    ]

    for (const variant of variants) {
      const token = typographyTokens[variant]
      const style = variantStyles[variant] as Record<string, unknown>

      expect(style.fontSize).toBe(token.fontSize)
      expect(style.lineHeight).toBe(token.lineHeight)
      expect(style.letterSpacing).toBe(token.letterSpacing)
      expect(style.fontFamily).toBe(token.nativeFontFamily)

      // Ensure no raw fontWeight is set to avoid Android custom font bugs
      expect(style.fontWeight).toBeUndefined()
    }
  })

  it("applies strictly mapped color classes for tokens", () => {
    const brandElement = renderNativeTypography({
      color: "brand-text",
      children: "Brand",
    })
    expect(brandElement.props.className).toContain("text-brand-text")

    const statusElement = renderNativeTypography({
      color: "status-approved",
      children: "Status",
    })
    expect(statusElement.props.className).toContain("text-status-approved")

    const mutedElement = renderNativeTypography({
      color: "text-muted",
      children: "Muted",
    })
    expect(mutedElement.props.className).toContain("text-text-muted")

    // Verify all token color names have a corresponding valid class
    for (const [name, className] of Object.entries(COLOR_TEXT_CLASSES)) {
      expect(className).toBe(`text-${name}`)
    }
  })

  it("merges custom className and custom style with variant style", () => {
    const customStyle = { opacity: 0.75 }
    const element = renderNativeTypography({
      variant: "heading-20",
      color: "brand-strong",
      className: "text-center mt-4",
      style: customStyle,
      children: "Heading",
    })

    expect(element.props.className).toBe("text-brand-strong text-center mt-4")

    const [variantStyle, userStyle] = element.props.style!
    expect(variantStyle.fontSize).toBe(20)
    expect(variantStyle.fontFamily).toBe("Outfit_600SemiBold")
    expect(userStyle).toBe(customStyle)
  })

  it("passes standard React Native Text props through", () => {
    const element = renderNativeTypography({
      numberOfLines: 2,
      testID: "native-typography",
      children: "Two lines",
    })

    expect(element.props.numberOfLines).toBe(2)
    expect(element.props.testID).toBe("native-typography")
  })
})
