import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Checkbox } from "./checkbox"

describe("Checkbox (Web)", () => {
  it("renders with composable subcomponents (Indicator + Label)", () => {
    const html = renderToString(
      <Checkbox defaultChecked>
        <Checkbox.Indicator />
        <Checkbox.Label>Remember my shift settings</Checkbox.Label>
      </Checkbox>
    )

    expect(html).toContain('role="checkbox"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain("bg-brand-strong")
    expect(html).toContain("lucide-check")
    expect(html).toContain("Remember my shift settings")
    expect(html).toContain("text-body-14")
  })

  it("renders unchecked state with border-border and bg-surface tokens", () => {
    const html = renderToString(
      <Checkbox checked={false}>
        <Checkbox.Indicator />
        <Checkbox.Label>Unchecked option</Checkbox.Label>
      </Checkbox>
    )

    expect(html).toContain('aria-checked="false"')
    expect(html).toContain("border-border")
    expect(html).toContain("bg-surface")
    expect(html).toContain("rounded-[4px]")
    expect(html).not.toContain("lucide-check")
  })

  it("renders indeterminate state with Minus icon and aria-checked=mixed", () => {
    const html = renderToString(
      <Checkbox indeterminate>
        <Checkbox.Indicator />
        <Checkbox.Label>Select all employees</Checkbox.Label>
      </Checkbox>
    )

    expect(html).toContain('aria-checked="mixed"')
    expect(html).toContain("bg-brand-strong")
    expect(html).toContain("lucide-minus")
  })

  it("applies disabled styles and attributes", () => {
    const html = renderToString(
      <Checkbox disabled>
        <Checkbox.Indicator />
        <Checkbox.Label>Disabled option</Checkbox.Label>
      </Checkbox>
    )

    expect(html).toContain("opacity-50")
    expect(html).toContain("cursor-not-allowed")
    expect(html).toContain("bg-border")
    expect(html).toContain("text-muted")
  })

  it("renders standalone Checkbox with default Indicator", () => {
    const html = renderToString(<Checkbox checked={true} />)

    expect(html).toContain('role="checkbox"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain("lucide-check")
  })
})
