import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { COLOR_TEXT_CLASSES } from "../utils/color-classes"
import { Typography, type TypographyVariant } from "./typography"

describe("Typography (Web)", () => {
  it("renders default body-14 variant with semantic p tag", () => {
    const html = renderToString(<Typography>Hello world</Typography>)
    expect(html).toContain("<p")
    expect(html).toContain("font-sans")
    expect(html).toContain("text-body-14")
    expect(html).toContain("Hello world")
  })

  it("adds no color class without color, so the text takes its parent's color", () => {
    const html = renderToString(<Typography>Inherited</Typography>)
    const colorClasses = Object.values(COLOR_TEXT_CLASSES)
    const classes = /class="([^"]*)"/.exec(html)?.[1]?.split(" ") ?? []
    expect(classes.filter((c) => colorClasses.includes(c))).toEqual([])
  })

  it("supports polymorphic rendering via as prop", () => {
    const htmlH1 = renderToString(<Typography as="h1">Heading 1</Typography>)
    expect(htmlH1).toMatch(/^<h1.*>Heading 1<\/h1>$/)

    const htmlSpan = renderToString(<Typography as="span">Span</Typography>)
    expect(htmlSpan).toMatch(/^<span.*>Span<\/span>$/)

    const htmlDiv = renderToString(<Typography as="div">Div</Typography>)
    expect(htmlDiv).toMatch(/^<div.*>Div<\/div>$/)
  })

  it("applies default semantic tag for each variant when as is not specified", () => {
    const expectedTags: Record<TypographyVariant, string> = {
      "display-28": "h1",
      "heading-20": "h2",
      "subhead-16": "h3",
      "body-14": "p",
      "body-14-medium": "p",
      "caption-12": "span",
      "caption-12-medium": "span",
    }

    for (const [variant, tag] of Object.entries(expectedTags)) {
      const html = renderToString(
        <Typography variant={variant as TypographyVariant}>Text</Typography>
      )
      expect(html).toMatch(new RegExp(`^<${tag}\\b`))
    }
  })

  it("supports all 7 typography scale variants with correct class names", () => {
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
      const html = renderToString(
        <Typography variant={variant}>Sample text</Typography>
      )
      expect(html).toContain(`text-${variant}`)
    }
  })

  it("applies strictly mapped color tokens", () => {
    const htmlBrand = renderToString(
      <Typography color="brand-text">Brand</Typography>
    )
    expect(htmlBrand).toContain("text-brand-text")

    const htmlStatus = renderToString(
      <Typography color="status-approved">Approved</Typography>
    )
    expect(htmlStatus).toContain("text-status-approved")

    const htmlMuted = renderToString(
      <Typography color="text-muted">Muted</Typography>
    )
    expect(htmlMuted).toContain("text-text-muted")
  })

  it("merges custom className with token classes", () => {
    const html = renderToString(
      <Typography className="custom-class tracking-wide">Custom</Typography>
    )
    expect(html).toContain("custom-class")
    expect(html).toContain("tracking-wide")
    expect(html).toContain("font-sans")
    expect(html).toContain("text-body-14")
  })

  it("passes HTML attributes through to rendered element", () => {
    const html = renderToString(
      <Typography id="test-id" data-testid="typography-root" aria-label="Label">
        Accessible text
      </Typography>
    )
    expect(html).toContain('id="test-id"')
    expect(html).toContain('data-testid="typography-root"')
    expect(html).toContain('aria-label="Label"')
  })
})
