import { EmptyStateMedia } from "@krew/ui-shared/empty-state"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { EmptyState } from "./empty-state"

describe("EmptyState (Web)", () => {
  it("renders title and description", () => {
    const html = renderToString(
      <EmptyState
        title="Department not found"
        description="This department does not exist."
      />
    )
    expect(html).toContain("Department not found")
    expect(html).toContain("This department does not exist.")
    expect(html).toContain('data-testid="empty-state"')
  })

  it("renders with card variant by default", () => {
    const html = renderToString(<EmptyState title="No items" />)
    expect(html).toContain("border-border")
    expect(html).toContain("rounded-card")
  })

  it("renders with transparent variant", () => {
    const html = renderToString(
      <EmptyState variant="transparent" title="No items" />
    )
    expect(html).toContain("bg-transparent")
    expect(html).toContain("border-0")
  })

  it("renders media presets correctly", () => {
    const notFoundHtml = renderToString(
      <EmptyState media="not-found" title="Not found" />
    )
    expect(notFoundHtml).toContain("krew-illustration")

    const enumHtml = renderToString(
      <EmptyState media={EmptyStateMedia.NotFound} title="Not found" />
    )
    expect(enumHtml).toContain("krew-illustration")

    const errorHtml = renderToString(<EmptyState media="error" title="Error" />)
    expect(errorHtml).toContain("krew-illustration")
  })

  it("renders action button when action props are provided", () => {
    const html = renderToString(
      <EmptyState
        title="Empty"
        action={{
          children: "Retry",
          variant: "secondary",
          testID: "retry-button",
        }}
      />
    )
    expect(html).toContain("Retry")
    expect(html).toContain('data-testid="retry-button"')
  })

  it("renders custom action node if provided", () => {
    const html = renderToString(
      <EmptyState
        title="Empty"
        action={<span data-testid="custom-action">Custom Action</span>}
      />
    )
    expect(html).toContain('data-testid="custom-action"')
    expect(html).toContain("Custom Action")
  })
})
