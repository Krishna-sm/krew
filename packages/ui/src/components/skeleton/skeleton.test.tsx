import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Skeleton } from "./skeleton"

describe("Skeleton (Web)", () => {
  it("renders with default text variant and shimmer class", () => {
    const html = renderToString(<Skeleton />)

    expect(html).toContain("skeleton-shimmer")
    expect(html).toContain("rounded")
    expect(html).toContain("h-4")
    expect(html).toContain("w-full")
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-hidden="true"')
  })

  it("renders circular variant for avatars with 9999px radius", () => {
    const html = renderToString(
      <Skeleton variant="circular" width={40} height={40} />
    )

    expect(html).toContain("skeleton-shimmer")
    expect(html).toContain("rounded-full")
    expect(html).toContain("width:40px")
    expect(html).toContain("height:40px")
  })

  it("renders rectangular variant for cards", () => {
    const html = renderToString(
      <Skeleton variant="rectangular" width="100%" height={120} />
    )

    expect(html).toContain("skeleton-shimmer")
    expect(html).toContain("rounded-card")
    expect(html).toContain("width:100%")
    expect(html).toContain("height:120px")
  })

  it("supports custom radius", () => {
    const html = renderToString(
      <Skeleton variant="rectangular" radius="button" />
    )

    expect(html).toContain("rounded-button")
  })

  it("supports custom className and inline styles", () => {
    const html = renderToString(
      <Skeleton className="my-custom-skeleton" style={{ opacity: 0.8 }} />
    )

    expect(html).toContain("my-custom-skeleton")
    expect(html).toContain("opacity:0.8")
  })
})
