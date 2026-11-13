import { describe, expect, it } from "vitest"

import { EMPTY_STATE_MEDIA, EmptyStateMedia } from "./index"

describe("EmptyStateMedia", () => {
  it("defines media enum options", () => {
    expect(EmptyStateMedia.NotFound).toBe("not-found")
    expect(EmptyStateMedia.Error).toBe("error")
    expect(EmptyStateMedia.Offline).toBe("offline")
    expect(EmptyStateMedia.Empty).toBe("empty")
  })

  it("exports EMPTY_STATE_MEDIA array containing all options", () => {
    expect(EMPTY_STATE_MEDIA).toEqual([
      "not-found",
      "error",
      "offline",
      "empty",
    ])
  })
})
