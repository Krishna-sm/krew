import { colors } from "@krew/tokens"
import { describe, expect, it } from "vitest"
import {
  Icon,
  ICON_REGISTRY,
  ICON_SIZES,
  type IconName,
  type IconSize,
} from "./icon"

describe("Icon (Native)", () => {
  it("renders with default size (md: 22), default color (text), and strokeWidth 1.5", () => {
    const element = Icon({ name: "House" })

    expect(element).toBeDefined()
    expect(element?.props.size).toBe(22)
    expect(element?.props.strokeWidth).toBe(1.5)
    expect(element?.props.className).toContain("text-text")
  })

  it("supports dot-notation usage <Icon.Component />", () => {
    const houseElement = Icon.House({ size: "md", color: "brand-text" })
    expect(houseElement).toBeDefined()
    expect(houseElement?.props.size).toBe(22)
    expect(houseElement?.props.className).toContain("text-brand-text")

    const calendarElement = Icon.CalendarCheck({
      size: "sm",
      color: "module-attendance",
    })
    expect(calendarElement).toBeDefined()
    expect(calendarElement?.props.size).toBe(20)
    expect(calendarElement?.props.className).toContain("text-module-attendance")
  })

  it("throws an error when an unknown icon name is supplied", () => {
    expect(() =>
      Icon({ name: "NonExistentIcon" as unknown as IconName })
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
      const element = Icon({ name: "CalendarCheck", size })
      expect(element?.props.size).toBe(expected)
    }
  })

  it("applies strictly mapped token color classes and resolves stroke colors", () => {
    const brandElement = Icon({ name: "House", color: "brand-text" })
    expect(brandElement?.props.className).toContain("text-brand-text")
    expect(brandElement?.props.color).toBe(colors["brand-text"].light)

    const attendanceElement = Icon({
      name: "CalendarCheck",
      color: "module-attendance",
    })
    expect(attendanceElement?.props.className).toContain(
      "text-module-attendance"
    )
    expect(attendanceElement?.props.color).toBe(
      colors["module-attendance"].light
    )

    const statusElement = Icon({ name: "Check", color: "status-approved" })
    expect(statusElement?.props.className).toContain("text-status-approved")
    expect(statusElement?.props.color).toBe(colors["status-approved"].light)

    const currentElement = Icon({ name: "Umbrella", color: "currentColor" })
    expect(currentElement?.props.className).toBeUndefined()
    expect(currentElement?.props.color).toBe("currentColor")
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

      const element = Icon({ name: key as IconName })
      expect(element).toBeDefined()
    }
  })

  it("merges custom className and passes standard native props through", () => {
    const element = Icon({
      name: "Heart",
      className: "mt-2 opacity-90",
      testID: "native-heart-icon",
    })

    expect(element?.props.className).toContain("text-text")
    expect(element?.props.className).toContain("mt-2")
    expect(element?.props.className).toContain("opacity-90")
    expect(element?.props.testID).toBe("native-heart-icon")
  })
})
