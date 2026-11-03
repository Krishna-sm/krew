import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { Textarea } from "./textarea"

describe("Textarea (Web)", () => {
  it("renders standalone Textarea with correct min-height, radius, and token styles", () => {
    const html = renderToString(
      <Textarea placeholder="Enter description" name="description" />
    )

    expect(html).toContain("min-h-[100px]")
    expect(html).toContain("rounded-button")
    expect(html).toContain("border-border")
    expect(html).toContain("bg-surface")
    expect(html).toContain("px-4")
    expect(html).toContain("py-3")
    expect(html).toContain('placeholder="Enter description"')
    expect(html).toContain('name="description"')
    expect(html).toContain("text-body-14")
    expect(html).toContain("caret-brand")
    expect(html).toContain('rows="4"')
  })

  it("applies invalid styles and attributes", () => {
    const html = renderToString(
      <Textarea invalid placeholder="Required description" />
    )

    expect(html).toContain('data-invalid="true"')
    expect(html).toContain("border-status-rejected")
    expect(html).toContain("ring-[0.5px]")
    expect(html).toContain("ring-status-rejected")
    expect(html).toContain("ring-inset")
    expect(html).toContain('aria-invalid="true"')
  })

  it("applies disabled state with bg-bg and opacity-50 on the container", () => {
    const html = renderToString(
      <Textarea disabled placeholder="Disabled field" />
    )

    expect(html).toContain('data-disabled="true"')
    expect(html).toContain("bg-bg")
    expect(html).toContain("opacity-50")
    expect(html).toContain("cursor-not-allowed")
    expect(html).toContain("disabled")
  })

  it("applies readOnly state with bg-bg and full contrast without focus ring", () => {
    const html = renderToString(<Textarea readOnly value="Read only notes" />)

    expect(html).toContain('data-readonly="true"')
    expect(html).toContain("bg-bg")
    expect(html).toContain("cursor-default")
    expect(html).toContain("readonly")
    expect(html).toContain('aria-readonly="true"')
    expect(html).not.toContain("focus-within:border-brand")
  })

  it("supports static focus state via data-state='focus'", () => {
    const html = renderToString(
      <Textarea data-state="focus" placeholder="Focused" />
    )

    expect(html).toContain('data-state="focus"')
    expect(html).toContain("border-brand")
    expect(html).toContain("ring-[0.5px]")
    expect(html).toContain("ring-brand")
  })

  it("satisfies React Hook Form contract: spreads register props seamlessly", () => {
    const mockOnChange = vi.fn()
    const mockOnBlur = vi.fn()
    const mockRef = vi.fn()

    const registerProps = {
      name: "departmentRemark",
      onChange: mockOnChange,
      onBlur: mockOnBlur,
      ref: mockRef,
    }

    const html = renderToString(
      <Textarea placeholder="Add a remark" {...registerProps} />
    )

    expect(html).toContain('name="departmentRemark"')
    expect(html).toContain('placeholder="Add a remark"')
  })

  it("renders character counter with showCount and maxLength", () => {
    const html = renderToString(
      <Textarea maxLength={200} showCount defaultValue="Initial comment" />
    )

    expect(html).toContain('maxLength="200"')
    expect(html).toContain("15/200")
    expect(html).toContain("text-text-muted")
  })

  it("applies warning and error status colors as character limit approaches or is reached", () => {
    const htmlApproaching = renderToString(
      <Textarea maxLength={10} showCount defaultValue="123456789" />
    )
    expect(htmlApproaching).toContain("9/10")
    expect(htmlApproaching).toContain("text-status-pending")

    const htmlReached = renderToString(
      <Textarea maxLength={10} showCount defaultValue="1234567890" />
    )
    expect(htmlReached).toContain("10/10")
    expect(htmlReached).toContain("text-status-rejected")
  })

  it("supports custom resize options", () => {
    const htmlVertical = renderToString(<Textarea resize="vertical" />)
    expect(htmlVertical).toContain("resize-y")

    const htmlNone = renderToString(<Textarea resize="none" />)
    expect(htmlNone).toContain("resize-none")
  })
})
