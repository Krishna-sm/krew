import { describe, expect, it } from "vitest"

import { imageLoadReducer, type ImageLoadState } from "./index"

describe("image shared", () => {
  it("handles image load reducer transitions", () => {
    const initial: ImageLoadState = { status: "loading", attempt: 0 }
    const loaded = imageLoadReducer(initial, { type: "load" })
    expect(loaded).toEqual({ status: "loaded", attempt: 0 })

    const failed = imageLoadReducer(initial, { type: "fail" })
    expect(failed).toEqual({ status: "error", attempt: 0, cause: "failed" })

    const retried = imageLoadReducer(failed, { type: "retry" })
    expect(retried).toEqual({ status: "loading", attempt: 1 })
  })

  it("retries from a later attempt but not an empty src", () => {
    expect(
      imageLoadReducer(
        { status: "error", attempt: 2, cause: "failed" },
        { type: "retry" }
      )
    ).toEqual({ status: "loading", attempt: 3 })

    const empty: ImageLoadState = {
      status: "error",
      attempt: 0,
      cause: "empty",
    }
    expect(imageLoadReducer(empty, { type: "retry" })).toBe(empty)
  })

  it("ignores events that do not apply to the current state", () => {
    const loaded: ImageLoadState = { status: "loaded", attempt: 0 }
    expect(imageLoadReducer(loaded, { type: "load" })).toBe(loaded)
    expect(imageLoadReducer(loaded, { type: "fail" })).toBe(loaded)
    expect(imageLoadReducer(loaded, { type: "retry" })).toBe(loaded)

    const failed: ImageLoadState = {
      status: "error",
      attempt: 0,
      cause: "failed",
    }
    expect(imageLoadReducer(failed, { type: "load" })).toBe(failed)
    expect(imageLoadReducer(failed, { type: "fail" })).toBe(failed)
  })
})
