import type { BadgeVariant } from "@krew/ui-shared/badge"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Badge, BADGE_DOT_CLASSES, BADGE_VARIANT_CLASSES } from "./badge"

describe("Badge (Web)", () => {
  it("renders with composable subcomponents (Dot + Label)", () => {
    const html = renderToString(
      <Badge variant="success">
        <Badge.Dot />
        <Badge.Label>Approved</Badge.Label>
      </Badge>
    )

    expect(html).toContain("inline-flex")
    expect(html).toContain("h-6")
    expect(html).toContain("rounded-chip")
    expect(html).toContain("bg-status-approved-bg")
    expect(html).toContain("text-status-approved")
    expect(html).toContain("bg-status-approved")
    expect(html).toContain("Approved")
    expect(html).toContain("text-caption-12-medium")
  })

  it("renders with icon subcomponent", () => {
    const html = renderToString(
      <Badge variant="info">
        <Badge.Icon name="CalendarCheck" />
        <Badge.Label>Upcoming</Badge.Label>
      </Badge>
    )

    expect(html).toContain("bg-status-upcoming-bg")
    expect(html).toContain("text-status-upcoming")
    expect(html).toContain("Upcoming")
    expect(html).toContain("lucide-calendar-check")
  })

  it("renders all 5 semantic variants with correct design token classes", () => {
    const variants: BadgeVariant[] = [
      "success",
      "warning",
      "danger",
      "info",
      "neutral",
    ]

    for (const variant of variants) {
      const html = renderToString(
        <Badge variant={variant}>
          <Badge.Dot />
          <Badge.Label>{variant}</Badge.Label>
        </Badge>
      )

      expect(html).toContain(BADGE_VARIANT_CLASSES[variant])
      expect(html).toContain(BADGE_DOT_CLASSES[variant])
      expect(html).toContain(variant)
    }
  })

  it("throws descriptive error when subcomponents are used outside <Badge>", () => {
    expect(() => renderToString(<Badge.Label>Orphan</Badge.Label>)).toThrow(
      "[Badge] Subcomponents must be used within a <Badge>."
    )
    expect(() => renderToString(<Badge.Dot />)).toThrow(
      "[Badge] Subcomponents must be used within a <Badge>."
    )
    expect(() => renderToString(<Badge.Icon name="Plus" />)).toThrow(
      "[Badge] Subcomponents must be used within a <Badge>."
    )
  })

  it("passes HTML attributes through", () => {
    const html = renderToString(
      <Badge id="test-badge" data-testid="status-chip" className="custom-class">
        <Badge.Label>Tagged</Badge.Label>
      </Badge>
    )

    expect(html).toContain('id="test-badge"')
    expect(html).toContain('data-testid="status-chip"')
    expect(html).toContain("custom-class")
  })
})
