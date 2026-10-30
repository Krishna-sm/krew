import {
  CARD_PADDING_CLASSES,
  CARD_VARIANT_CLASSES,
  type CardPadding,
} from "@krew/ui-shared/card"
import * as React from "react"
import { describe, expect, it } from "vitest"
import { Card } from "./card"

type TestElement = React.ReactElement<{
  testID?: string
  className?: string
  children?: React.ReactNode
  variant?: string
  color?: string
  style?: unknown
}>

describe("Card (Native)", () => {
  it("renders with compound subcomponents (Header, Title, Description, Content, Footer)", () => {
    const header = Card.Header({
      children: [
        Card.Title({ children: "Upcoming Leave" }),
        Card.Description({ children: "Your scheduled time off" }),
      ],
    })
    const content = Card.Content({ children: "Modular Content" })
    const footer = Card.Footer({ children: "Action Footer" })

    const element = Card({
      variant: "base",
      children: [header, content, footer],
    })

    expect(element).toBeDefined()
    expect(element.props.testID).toBe("card-root")
    expect(element.props.className).toContain("rounded-card")
    expect(element.props.className).toContain("border")
    expect(element.props.className).toContain("bg-surface")
    expect(element.props.className).toContain("border-border")
    expect(element.props.className).toContain("p-4")

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(3)

    expect(header.props.testID).toBe("card-header")
    expect(content.props.testID).toBe("card-content")
    expect(footer.props.testID).toBe("card-footer")
  })

  it("renders base variant with correct token classes and no shadows", () => {
    const element = Card({
      variant: "base",
      children: "Base test",
    })

    expect(element.props.className).toContain(CARD_VARIANT_CLASSES.base)
    expect(element.props.className).toContain("rounded-card")
    expect(element.props.className).not.toContain("shadow-")
  })

  it("renders highlight variant with correct brand token classes and no shadows", () => {
    const element = Card({
      variant: "highlight",
      children: "Highlight test",
    })

    expect(element.props.className).toContain(CARD_VARIANT_CLASSES.highlight)
    expect(element.props.className).toContain("bg-brand-soft")
    expect(element.props.className).toContain("border-brand/30")
    expect(element.props.className).toContain("rounded-card")
    expect(element.props.className).not.toContain("shadow-")
  })

  it("supports all padding variants with md (16px) as default", () => {
    const paddings: CardPadding[] = ["none", "sm", "md", "lg"]

    for (const padding of paddings) {
      const element = Card({
        padding,
        children: padding,
      })

      expect(element.props.className).toContain(CARD_PADDING_CLASSES[padding])
    }

    const defaultElement = Card({ children: "Default" })
    expect(defaultElement.props.className).toContain("p-4")
  })

  it("renders Title with heading-20 by default and supports subhead-16", () => {
    const titleDefault = Card.Title({ children: "Default Title" })
    expect(titleDefault.props.variant).toBe("heading-20")
    expect(titleDefault.props.color).toBe("text")
    expect(titleDefault.props.testID).toBe("card-title")

    const titleSubhead = Card.Title({
      variant: "subhead-16",
      color: "brand-text",
      children: "Subhead Title",
    })
    expect(titleSubhead.props.variant).toBe("subhead-16")
    expect(titleSubhead.props.color).toBe("brand-text")
  })

  it("renders Description with caption-12 and text-muted by default", () => {
    const desc = Card.Description({ children: "Description text" })
    expect(desc.props.variant).toBe("caption-12")
    expect(desc.props.color).toBe("text-muted")
    expect(desc.props.testID).toBe("card-description")
  })

  it("passes testID, custom style, and className", () => {
    const element = Card({
      testID: "custom-card",
      className: "custom-class",
      style: { opacity: 0.95 },
      children: "Card content",
    })

    expect(element.props.testID).toBe("custom-card")
    expect(element.props.className).toContain("custom-class")
    expect(element.props.style).toEqual({ opacity: 0.95 })
  })
})
