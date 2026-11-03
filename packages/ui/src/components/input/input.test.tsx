import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { Button } from "../button"
import { Icon } from "../icon"
import { Input, InputGroup } from "./input"

describe("Input & InputGroup (Web)", () => {
  it("renders standalone Input with correct height, radius, and token styles", () => {
    const html = renderToString(
      <Input placeholder="Enter title" name="title" />
    )

    expect(html).toContain("h-12")
    expect(html).toContain("rounded-button")
    expect(html).toContain("border-border")
    expect(html).toContain("bg-surface")
    expect(html).toContain("px-4")
    expect(html).toContain('placeholder="Enter title"')
    expect(html).toContain('name="title"')
    expect(html).toContain("text-body-14")
    expect(html).toContain("caret-brand")
  })

  it("renders InputGroup with composable Prefix, Input, and Suffix", () => {
    const html = renderToString(
      <InputGroup>
        <InputGroup.Prefix>
          <Icon name="Envelope" size="sm" color="text-muted" />
        </InputGroup.Prefix>
        <InputGroup.Input placeholder="you@company.com" type="email" />
        <InputGroup.Suffix inset="button">
          <Button variant="ghost" size="sm" type="button">
            Verify
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
    )

    expect(html).toContain("lucide-mail")
    expect(html).toContain('placeholder="you@company.com"')
    expect(html).toContain('type="email"')
    expect(html).toContain("Verify")
    expect(html).toContain("-mr-2.5")
  })

  it("applies invalid styles and attributes without layout shift", () => {
    const html = renderToString(
      <InputGroup invalid>
        <InputGroup.Input placeholder="Required" />
      </InputGroup>
    )

    expect(html).toContain('data-invalid="true"')
    expect(html).toContain("border-status-rejected")
    expect(html).toContain("ring-[0.5px]")
    expect(html).toContain("ring-status-rejected")
    expect(html).toContain("ring-inset")
    expect(html).toContain('aria-invalid="true"')
  })

  it("applies disabled state with bg-bg and opacity-50 on the box only", () => {
    const html = renderToString(
      <InputGroup disabled>
        <InputGroup.Input placeholder="Disabled" />
      </InputGroup>
    )

    expect(html).toContain('data-disabled="true"')
    expect(html).toContain("bg-bg")
    expect(html).toContain("opacity-50")
    expect(html).toContain("cursor-not-allowed")
    expect(html).toContain("disabled")
  })

  it("applies readOnly state with bg-bg and full contrast without focus ring", () => {
    const html = renderToString(
      <InputGroup readOnly>
        <InputGroup.Input value="Read Only Value" />
      </InputGroup>
    )

    expect(html).toContain('data-readonly="true"')
    expect(html).toContain("bg-bg")
    expect(html).toContain("cursor-default")
    expect(html).toContain("readonly")
    expect(html).toContain('aria-readonly="true"')
    // Should not have focus-within:border-brand when readOnly
    expect(html).not.toContain("focus-within:border-brand")
  })

  it("supports static focus state via data-state='focus' for visual testing", () => {
    const html = renderToString(
      <InputGroup data-state="focus">
        <InputGroup.Input />
      </InputGroup>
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
      name: "employeeEmail",
      onChange: mockOnChange,
      onBlur: mockOnBlur,
      ref: mockRef,
    }

    const html = renderToString(
      <InputGroup>
        <InputGroup.Input
          type="email"
          placeholder="work@krew.dev"
          {...registerProps}
        />
      </InputGroup>
    )

    expect(html).toContain('name="employeeEmail"')
    expect(html).toContain('type="email"')
    expect(html).toContain('placeholder="work@krew.dev"')
  })

  it("supports text prefixes such as currency or country code", () => {
    const html = renderToString(
      <InputGroup>
        <InputGroup.Prefix>+91</InputGroup.Prefix>
        <InputGroup.Input type="tel" />
      </InputGroup>
    )

    expect(html).toContain("+91")
    expect(html).toContain('type="tel"')
  })

  it("renders character counter with showCount and maxLength", () => {
    const html = renderToString(
      <Input placeholder="Code" maxLength={10} showCount defaultValue="KREW" />
    )

    expect(html).toContain('maxLength="10"')
    expect(html).toContain("4/10")
    expect(html).toContain("text-text-muted")
  })

  it("applies status color when character limit is reached or approaching", () => {
    const htmlApproaching = renderToString(
      <Input maxLength={10} showCount defaultValue="123456789" />
    )
    expect(htmlApproaching).toContain("9/10")
    expect(htmlApproaching).toContain("text-status-pending")

    const htmlReached = renderToString(
      <Input maxLength={10} showCount defaultValue="1234567890" />
    )
    expect(htmlReached).toContain("10/10")
    expect(htmlReached).toContain("text-status-rejected")
  })

  it("supports InputGroup.Counter in composite groups", () => {
    const html = renderToString(
      <InputGroup>
        <InputGroup.Input maxLength={20} defaultValue="hello" />
        <InputGroup.Suffix>
          <InputGroup.Counter current={5} max={20} />
        </InputGroup.Suffix>
      </InputGroup>
    )

    expect(html).toContain("5/20")
  })
})
