import { imageLoadReducer } from "@krew/ui-shared/image"
import { describe, expect, it } from "vitest"

import { initialImageState } from "./image-state"

describe("image load state machine", () => {
  it("starts loading when there is a src", () => {
    expect(initialImageState(true)).toEqual({ status: "loading", attempt: 0 })
  })

  it("starts in error without a request when the src is empty", () => {
    expect(initialImageState(false)).toEqual({
      status: "error",
      attempt: 0,
      cause: "empty",
    })
  })

  it("ignores retry when the src is empty", () => {
    const state = initialImageState(false)
    expect(imageLoadReducer(state, { type: "retry" })).toBe(state)
  })

  it("ignores a second load or a late failure once loaded", () => {
    const loaded = { status: "loaded", attempt: 0 } as const
    expect(imageLoadReducer(loaded, { type: "load" })).toBe(loaded)
    expect(imageLoadReducer(loaded, { type: "fail" })).toBe(loaded)
    expect(imageLoadReducer(loaded, { type: "retry" })).toBe(loaded)
  })

  it("ignores load and fail events after an error", () => {
    const failed = { status: "error", attempt: 0, cause: "failed" } as const
    expect(imageLoadReducer(failed, { type: "load" })).toBe(failed)
    expect(imageLoadReducer(failed, { type: "fail" })).toBe(failed)
  })
})
