import {
  CARD_PADDING_CLASSES,
  CARD_VARIANT_CLASSES,
  type CardPadding,
} from "@krew/ui-shared/card"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Button } from "../button"
import { Card } from "./card"

describe("Card (Web)", () => {
  it("renders with compound subcomponents (Header, Title, Description, Content, Footer)", () => {
    const html = renderToString(
      <Card variant="base">
        <Card.Header>
          <Card.Title>Upcoming Leave</Card.Title>
          <Card.Description>Your scheduled time off</Card.Description>
        </Card.Header>
        <Card.Content>
          <span>2 days requested</span>
        </Card.Content>
        <Card.Footer>
          <Button>View details</Button>
        </Card.Footer>
      </Card>
    )

    expect(html).toContain("rounded-card")
    expect(html).toContain("border")
    expect(html).toContain("bg-surface")
    expect(html).toContain("border-border")
    expect(html).toContain("p-4")
    expect(html).toContain("Upcoming Leave")
    expect(html).toContain("text-heading-20")
    expect(html).toContain("Your scheduled time off")
    expect(html).toContain("text-caption-12")
    expect(html).toContain("text-text-muted")
    expect(html).toContain("2 days requested")
    expect(html).toContain("View details")
  })

  it("renders base variant with correct design token classes and no box-shadow", () => {
    const html = renderToString(
      <Card variant="base">
        <Card.Content>Base content</Card.Content>
      </Card>
    )

    expect(html).toContain(CARD_VARIANT_CLASSES.base)
    expect(html).toContain("rounded-card")
    expect(html).not.toContain("shadow-")
  })

  it("renders highlight variant with correct brand token classes and no box-shadow", () => {
    const html = renderToString(
      <Card variant="highlight">
        <Card.Content>Highlight content</Card.Content>
      </Card>
    )

    expect(html).toContain(CARD_VARIANT_CLASSES.highlight)
    expect(html).toContain("bg-brand-soft")
    expect(html).toContain("border-brand/30")
    expect(html).toContain("rounded-card")
    expect(html).not.toContain("shadow-")
  })

  it("supports all padding variants with md (16px) as default", () => {
    const paddings: CardPadding[] = ["none", "sm", "md", "lg"]

    for (const padding of paddings) {
      const html = renderToString(
        <Card padding={padding}>
          <Card.Content>{padding}</Card.Content>
        </Card>
      )

      expect(html).toContain(CARD_PADDING_CLASSES[padding])
    }

    const defaultHtml = renderToString(
      <Card>
        <Card.Content>Default</Card.Content>
      </Card>
    )
    expect(defaultHtml).toContain("p-4")
  })

  it("supports Title variants and polymorphic as prop", () => {
    const html = renderToString(
      <Card>
        <Card.Header>
          <Card.Title as="h2" variant="subhead-16">
            Subhead Title
          </Card.Title>
        </Card.Header>
      </Card>
    )

    expect(html).toContain("<h2")
    expect(html).toContain("text-subhead-16")
    expect(html).toContain("Subhead Title")
  })

  it("supports custom Description styling and custom semantic tag", () => {
    const html = renderToString(
      <Card>
        <Card.Header>
          <Card.Description as="span" className="italic">
            Helper note
          </Card.Description>
        </Card.Header>
      </Card>
    )

    expect(html).toContain("<span")
    expect(html).toContain("italic")
    expect(html).toContain("text-caption-12")
    expect(html).toContain("Helper note")
  })

  it("passes HTML attributes and ref through", () => {
    const ref = React.createRef<HTMLDivElement>()
    const html = renderToString(
      <Card
        id="card-123"
        data-testid="bento-tile"
        className="custom-container"
        ref={ref}
      >
        <Card.Content>Pass through test</Card.Content>
      </Card>
    )

    expect(html).toContain('id="card-123"')
    expect(html).toContain('data-testid="bento-tile"')
    expect(html).toContain("custom-container")
  })
})
