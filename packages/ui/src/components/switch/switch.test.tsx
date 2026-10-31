// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Switch } from "./switch"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe("Switch (Web - SSR)", () => {
  it("renders with role='switch' and default unchecked state", () => {
    const html = renderToString(<Switch accessibilityLabel="Toggle feature" />)

    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="false"')
    expect(html).toContain("bg-border")
    expect(html).toContain('aria-label="Toggle feature"')
    expect(html).toContain("data-unchecked")
    expect(html).toContain('type="checkbox"')
  })

  it("renders checked state with bg-brand-strong and aria-checked='true'", () => {
    const html = renderToString(<Switch checked={true} />)

    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain("data-[checked]:bg-brand-strong")
    expect(html).toContain("data-checked")
  })

  it("renders disabled state with aria-disabled='true', opacity-50, and cursor-not-allowed", () => {
    const html = renderToString(<Switch disabled />)

    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain("data-[disabled]:opacity-50")
    expect(html).toContain("data-[disabled]:cursor-not-allowed")
    expect(html).toContain("data-disabled")
    expect(html).toContain('tabindex="-1"')
  })

  it("passes testID as data-testid", () => {
    const html = renderToString(<Switch testID="feature-switch" />)

    expect(html).toContain('data-testid="feature-switch"')
  })

  it("passes accessibilityLabel and accessibilityHint", () => {
    const html = renderToString(
      <Switch
        accessibilityLabel="Notifications"
        accessibilityHint="Enables push alerts"
      />
    )

    expect(html).toContain('aria-label="Notifications"')
    expect(html).toContain('aria-description="Enables push alerts"')
  })

  it("passes name, value, and id to the hidden input for form submission", () => {
    const html = renderToString(
      <Switch
        id="shift-switch"
        name="autoClock"
        value="enabled"
        checked={true}
      />
    )

    expect(html).toContain('id="shift-switch"')
    expect(html).toContain('name="autoClock"')
    expect(html).toContain('value="enabled"')
  })

  it("merges custom className overrides", () => {
    const html = renderToString(<Switch className="custom-test-class" />)

    expect(html).toContain("custom-test-class")
    expect(html).toContain("bg-border")
  })
})

describe("Switch (Web - Interactive)", () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    document.body.innerHTML = ""
  })

  it("toggles state and calls onCheckedChange on click (uncontrolled)", () => {
    const onCheckedChange = vi.fn()
    act(() => {
      root.render(
        <Switch
          defaultChecked={false}
          onCheckedChange={onCheckedChange}
          accessibilityLabel="Toggle setting"
        />
      )
    })

    const switchElement = container.querySelector(
      '[role="switch"]'
    ) as HTMLElement
    expect(switchElement).not.toBeNull()
    expect(switchElement.getAttribute("aria-checked")).toBe("false")

    act(() => {
      switchElement.click()
    })

    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(switchElement.getAttribute("aria-checked")).toBe("true")

    act(() => {
      switchElement.click()
    })

    expect(onCheckedChange).toHaveBeenCalledTimes(2)
    expect(onCheckedChange).toHaveBeenCalledWith(false)
    expect(switchElement.getAttribute("aria-checked")).toBe("false")
  })

  it("calls onCheckedChange but respects controlled checked prop", () => {
    const onCheckedChange = vi.fn()
    act(() => {
      root.render(
        <Switch
          checked={false}
          onCheckedChange={onCheckedChange}
          accessibilityLabel="Controlled switch"
        />
      )
    })

    const switchElement = container.querySelector(
      '[role="switch"]'
    ) as HTMLElement
    expect(switchElement.getAttribute("aria-checked")).toBe("false")

    act(() => {
      switchElement.click()
    })

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    // Controlled value hasn't changed from props
    expect(switchElement.getAttribute("aria-checked")).toBe("false")
  })

  it("does not toggle or trigger onCheckedChange when disabled", () => {
    const onCheckedChange = vi.fn()
    act(() => {
      root.render(
        <Switch
          disabled
          defaultChecked={false}
          onCheckedChange={onCheckedChange}
          accessibilityLabel="Disabled switch"
        />
      )
    })

    const switchElement = container.querySelector(
      '[role="switch"]'
    ) as HTMLElement
    expect(switchElement.getAttribute("aria-disabled")).toBe("true")

    act(() => {
      switchElement.click()
    })

    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(switchElement.getAttribute("aria-checked")).toBe("false")
  })

  it("toggles when Space or Enter key is pressed", () => {
    const onCheckedChange = vi.fn()
    act(() => {
      root.render(
        <Switch
          defaultChecked={false}
          onCheckedChange={onCheckedChange}
          accessibilityLabel="Keyboard switch"
        />
      )
    })

    const switchElement = container.querySelector(
      '[role="switch"]'
    ) as HTMLElement

    act(() => {
      switchElement.dispatchEvent(
        new KeyboardEvent("keydown", { key: " ", bubbles: true })
      )
      switchElement.dispatchEvent(
        new KeyboardEvent("keyup", { key: " ", bubbles: true })
      )
    })

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(switchElement.getAttribute("aria-checked")).toBe("true")
  })
})
