import type { ButtonSize, ButtonVariant } from "@krew/ui-shared/button"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Icon } from "../icon"
import { Button } from "./button"

describe("Button (Web)", () => {
  it("renders with composable children (Icon + text)", () => {
    const html = renderToString(
      <Button variant="primary" size="md">
        <Icon name="Plus" size={20} />
        <span>Apply Leave</span>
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
      { bgClass: string; textColorClass: string }
    > = {
      primary: { bgClass: "bg-brand-strong", textColorClass: "text-surface" },
      secondary: { bgClass: "bg-surface", textColorClass: "text-text" },
      ghost: { bgClass: "bg-transparent", textColorClass: "text-brand-text" },
      destructive: {
        bgClass: "bg-status-rejected-bg",
        textColorClass: "text-status-rejected",
      },
    }

    for (const [variant, expected] of Object.entries(variants)) {
      const html = renderToString(
        <Button variant={variant as ButtonVariant}>{variant}</Button>
      )
      expect(html).toContain(expected.bgClass)
      expect(html).toContain(expected.textColorClass)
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
        <Button size={size as ButtonSize}>{size}</Button>
      )
      expect(html).toContain(expected.heightClass)
      expect(html).toContain(expected.typographyClass)
    }
  })

  it("supports loading state with accessibility attributes and disabled state", () => {
    const html = renderToString(
      <Button loading>
        <Icon name="ArrowsClockwise" className="animate-spin" />
        Submitting...
      </Button>
    )

    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain("disabled")
    expect(html).toContain("animate-spin")
  })

  it("supports disabled state with muted color token and pointer-events-none", () => {
    const html = renderToString(<Button disabled>Disabled</Button>)

    expect(html).toContain("disabled")
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain("pointer-events-none")
    expect(html).toContain("disabled:text-text-muted")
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
