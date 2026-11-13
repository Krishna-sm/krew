import { NOTICE_VARIANTS } from "@krew/ui-shared/notice"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Notice, NOTICE_BACKGROUND_CLASSES } from "./notice"

describe("Notice (Web)", () => {
  it.each(NOTICE_VARIANTS)("renders the %s tint and icon color", (variant) => {
    const html = renderToString(
      <Notice variant={variant} description="Message" />
    )
    expect(html).toContain(NOTICE_BACKGROUND_CLASSES[variant])
    expect(html).toContain("rounded-button")
    expect(html).toContain('data-testid="notice-icon"')
  })

  it("is a polite status for success and info", () => {
    expect(
      renderToString(<Notice variant="success" title="Saved" />)
    ).toContain('role="status"')
    expect(
      renderToString(<Notice variant="info" title="Heads up" />)
    ).toContain('role="status"')
  })

  it("is an alert for warning and danger", () => {
    expect(
      renderToString(<Notice variant="warning" title="Check fields" />)
    ).toContain('role="alert"')
    expect(
      renderToString(<Notice variant="danger" title="Sync failed" />)
    ).toContain('role="alert"')
  })

  it("prefixes the variant for screen readers", () => {
    const html = renderToString(
      <Notice variant="danger" title="Payroll sync failed" />
    )
    expect(html).toMatch(/<span class="[^"]*sr-only[^"]*">Error: <\/span>/)
  })

  it("mutes the description only when a title is present", () => {
    const withTitle = renderToString(
      <Notice variant="info" title="Title" description="Body" />
    )
    const alone = renderToString(<Notice variant="info" description="Body" />)
    expect(withTitle).toContain("text-text-muted")
    expect(alone).not.toContain("text-text-muted")
  })

  it("hides the icon with icon={false} and renders a custom one", () => {
    expect(
      renderToString(<Notice variant="info" icon={false} title="No icon" />)
    ).not.toContain("notice-icon")
    expect(
      renderToString(
        <Notice
          variant="info"
          icon={<svg data-custom="true" />}
          title="Custom"
        />
      )
    ).toContain('data-custom="true"')
  })

  it("renders the action and a Dismiss button only when dismissible", () => {
    const html = renderToString(
      <Notice
        variant="warning"
        title="Subscription expiring"
        action={<a href="/billing">Renew now</a>}
        dismissible
        onDismiss={() => {}}
      />
    )
    expect(html).toContain("Renew now")
    expect(html).toContain('aria-label="Dismiss"')
    expect(
      renderToString(<Notice variant="warning" title="Not dismissible" />)
    ).not.toContain("Dismiss")
  })
})
