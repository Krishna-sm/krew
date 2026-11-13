import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { RadioGroup } from "./radio-group"

describe("RadioGroup (Web)", () => {
  it("renders with composable subcomponents (Item + Indicator + Label)", () => {
    const html = renderToString(
      <RadioGroup value="full-day">
        <RadioGroup.Item value="full-day">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Full Day</RadioGroup.Label>
        </RadioGroup.Item>
        <RadioGroup.Item value="first-half">
          <RadioGroup.Indicator />
          <RadioGroup.Label>First Half</RadioGroup.Label>
        </RadioGroup.Item>
      </RadioGroup>
    )

    expect(html).toContain('role="radiogroup"')
    expect(html).toContain('role="radio"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain('aria-checked="false"')
    expect(html).toContain("bg-brand-strong")
    expect(html).toContain("rounded-full")
    expect(html).toContain("Full Day")
    expect(html).toContain("First Half")
  })

  it("renders unchecked item with border-border and bg-surface tokens", () => {
    const html = renderToString(
      <RadioGroup value="first-half">
        <RadioGroup.Item value="full-day">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Full Day</RadioGroup.Label>
        </RadioGroup.Item>
      </RadioGroup>
    )

    expect(html).toContain('aria-checked="false"')
    expect(html).toContain("border-border")
    expect(html).toContain("bg-surface")
    expect(html).toContain("rounded-full")
  })

  it("supports horizontal and vertical orientations", () => {
    const verticalHtml = renderToString(
      <RadioGroup orientation="vertical">
        <RadioGroup.Item value="1">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Option 1</RadioGroup.Label>
        </RadioGroup.Item>
      </RadioGroup>
    )
    expect(verticalHtml).toContain("flex-col")
    expect(verticalHtml).toContain('aria-orientation="vertical"')

    const horizontalHtml = renderToString(
      <RadioGroup orientation="horizontal">
        <RadioGroup.Item value="1">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Option 1</RadioGroup.Label>
        </RadioGroup.Item>
      </RadioGroup>
    )
    expect(horizontalHtml).toContain("flex-row")
    expect(horizontalHtml).toContain('aria-orientation="horizontal"')
  })

  it("applies disabled styles to individual items and whole group", () => {
    const html = renderToString(
      <RadioGroup disabled>
        <RadioGroup.Item value="full-day">
          <RadioGroup.Indicator />
          <RadioGroup.Label>Full Day</RadioGroup.Label>
        </RadioGroup.Item>
      </RadioGroup>
    )

    expect(html).toContain("opacity-50")
    expect(html).toContain("cursor-not-allowed")
    expect(html).toContain("bg-border")
    expect(html).toContain("text-muted")
  })
})
