import { COLOR_TEXT_CLASSES } from "@krew/ui-shared/color"
import { ICON_SIZES, type IconSize } from "@krew/ui-shared/icon"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Icon, ICON_REGISTRY, type IconName } from "./icon"

describe("Icon (Web)", () => {
  it("renders with default size (md: 22px), default color (currentColor), and strokeWidth 1.5", () => {
    const html = renderToString(<Icon name="House" />)

    expect(html).toContain("<svg")
    expect(html).toContain('width="22"')
    expect(html).toContain('height="22"')
    expect(html).toContain('stroke-width="1.5"')
    expect(html).toContain('stroke="currentColor"')
    const colorClasses = Object.values(COLOR_TEXT_CLASSES)
    const classes = /class="([^"]*)"/.exec(html)?.[1]?.split(" ") ?? []
    expect(classes.filter((c) => colorClasses.includes(c))).toEqual([])
  })

  it("supports dot-notation usage <Icon.Component />", () => {
    const htmlHouse = renderToString(
      <Icon.House size="md" color="brand-text" />
    )
    expect(htmlHouse).toContain("<svg")
    expect(htmlHouse).toContain('width="22"')
    expect(htmlHouse).toContain("text-brand-text")

    const htmlCalendar = renderToString(
      <Icon.CalendarCheck size="sm" color="accent-blue" />
    )
    expect(htmlCalendar).toContain("<svg")
    expect(htmlCalendar).toContain('width="20"')
    expect(htmlCalendar).toContain("text-accent-blue")
  })

  it("throws an error when an unknown icon name is supplied", () => {
    expect(() =>
      renderToString(<Icon name={"NonExistentIcon" as unknown as IconName} />)
    ).toThrowError(/Unknown icon: "NonExistentIcon"/)
  })

  it("maps sm, md, lg sizes correctly and supports custom numeric sizes", () => {
    const sizeCases: Array<[IconSize, number]> = [
      ["sm", ICON_SIZES.sm],
      ["md", ICON_SIZES.md],
      ["lg", ICON_SIZES.lg],
      [18, 18],
      [32, 32],
    ]

    for (const [size, expected] of sizeCases) {
      const html = renderToString(<Icon name="CalendarCheck" size={size} />)
      expect(html).toContain(`width="${expected}"`)
      expect(html).toContain(`height="${expected}"`)
    }
  })

  it("applies strictly mapped token color classes", () => {
    const htmlBrand = renderToString(<Icon name="House" color="brand-text" />)
    expect(htmlBrand).toContain("text-brand-text")

    const htmlAttendance = renderToString(
      <Icon name="CalendarCheck" color="accent-blue" />
    )
    expect(htmlAttendance).toContain("text-accent-blue")

    const htmlStatus = renderToString(
      <Icon name="Check" color="status-approved" />
    )
    expect(htmlStatus).toContain("text-status-approved")

    const htmlText = renderToString(<Icon name="House" color="text" />)
    expect(htmlText).toContain("text-text")

    const htmlCurrent = renderToString(
      <Icon name="Umbrella" color="currentColor" />
    )
    expect(htmlCurrent).not.toContain("text-text")
    expect(htmlCurrent).toContain('stroke="currentColor"')
  })

  it("ensures every icon in ICON_REGISTRY has Component, glyph, action, and description", () => {
    const entries = Object.entries(ICON_REGISTRY)
    expect(entries.length).toBeGreaterThanOrEqual(12)

    for (const [key, meta] of entries) {
      expect(meta.Component).toBeDefined()
      expect(typeof meta.glyph).toBe("string")
      expect(meta.glyph.length).toBeGreaterThan(0)
      expect(typeof meta.action).toBe("string")
      expect(meta.action.length).toBeGreaterThan(0)
      expect(typeof meta.description).toBe("string")
      expect(meta.description.length).toBeGreaterThan(0)

      const html = renderToString(<Icon name={key as IconName} />)
      expect(html).toContain("<svg")
    }
  })

  it("merges custom className and passes attributes through", () => {
    const html = renderToString(
      <Icon
        name="Heart"
        className="custom-icon-class hover:opacity-80"
        data-testid="heart-icon"
        id="kudos-heart"
        aria-label="Praise reaction"
      />
    )

    expect(html).toContain("custom-icon-class")
    expect(html).toContain("hover:opacity-80")
    expect(html).toContain('data-testid="heart-icon"')
    expect(html).toContain('id="kudos-heart"')
    expect(html).toContain('aria-label="Praise reaction"')
  })
})
