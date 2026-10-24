import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Button, type ButtonSize, type ButtonVariant } from "./button"

describe("Button (Web)", () => {
  it("renders with composable subcomponents (Icon + Label)", () => {
    const html = renderToString(
      <Button variant="primary" size="md">
        <Button.Icon name="Plus" />
        <Button.Label>Apply Leave</Button.Label>
      </Button>
    )

    expect(html).toContain("<button")
    expect(html).toContain('type="button"')
    expect(html).toContain("bg-brand-strong")
    expect(html).toContain("Apply Leave")
    expect(html).toContain("text-body-14-medium")
    expect(html).toContain("text-surface")
    expect(html).toContain("lucide-plus")
  })

  it("renders all 4 variants with correct style tokens", () => {
    const variants: Record<
      ButtonVariant,
      { bgClass: string; labelColorClass: string }
    > = {
      primary: { bgClass: "bg-brand-strong", labelColorClass: "text-surface" },
      secondary: { bgClass: "bg-surface", labelColorClass: "text-text" },
      ghost: { bgClass: "bg-transparent", labelColorClass: "text-brand-text" },
      destructive: {
        bgClass: "bg-status-rejected-bg",
        labelColorClass: "text-status-rejected",
      },
    }

    for (const [variant, expected] of Object.entries(variants)) {
      const html = renderToString(
        <Button variant={variant as ButtonVariant}>
          <Button.Label>{variant}</Button.Label>
        </Button>
      )
      expect(html).toContain(expected.bgClass)
      expect(html).toContain(expected.labelColorClass)
    }
  })

  it("renders all 3 sizes with correct height and typography variant", () => {
    const sizes: Record<
      ButtonSize,
      { heightClass: string; typographyClass: string }
    > = {
      sm: { heightClass: "h-9", typographyClass: "text-caption-12-medium" },
      md: { heightClass: "h-11", typographyClass: "text-body-14-medium" },
      lg: { heightClass: "h-[52px]", typographyClass: "text-subhead-16" },
    }

    for (const [size, expected] of Object.entries(sizes)) {
      const html = renderToString(
        <Button size={size as ButtonSize}>
          <Button.Label>{size}</Button.Label>
        </Button>
      )
      expect(html).toContain(expected.heightClass)
      expect(html).toContain(expected.typographyClass)
    }
  })

  it("supports loading state with accessibility attributes and disabled state", () => {
    const html = renderToString(
      <Button loading>
        <Button.Icon name="ArrowsClockwise" className="animate-spin" />
        <Button.Label>Submitting...</Button.Label>
      </Button>
    )

    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain("disabled")
    expect(html).toContain("animate-spin")
  })

  it("supports disabled state with muted color token and pointer-events-none", () => {
    const html = renderToString(
      <Button disabled>
        <Button.Label>Disabled</Button.Label>
      </Button>
    )

    expect(html).toContain("disabled")
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain("pointer-events-none")
    expect(html).toContain("text-text-muted")
  })

  it("throws descriptive error when subcomponents are used outside <Button>", () => {
    expect(() => renderToString(<Button.Label>Orphan</Button.Label>)).toThrow(
      "[Button] Subcomponents must be used within a <Button>."
    )
    expect(() => renderToString(<Button.Icon name="Plus" />)).toThrow(
      "[Button] Subcomponents must be used within a <Button>."
    )
  })

  it("passes HTML button attributes through", () => {
    const html = renderToString(
      <Button type="submit" id="submit-btn" data-testid="test-button">
        Submit
      </Button>
    )

    expect(html).toContain('type="submit"')
    expect(html).toContain('id="submit-btn"')
    expect(html).toContain('data-testid="test-button"')
  })
})
