import { imageLoadReducer } from "@krew/ui-shared/image"
import { describe, expect, it } from "vitest"
import { hasImageSource, initialImageState } from "./image-state"

const none = new Set<string>()

describe("image load state machine (Native)", () => {
  it("starts loading for a remote uri or a bundled asset", () => {
    expect(initialImageState("https://cdn.krew.app/a.jpg", none)).toEqual({
      status: "loading",
      attempt: 0,
    })
    expect(initialImageState(42, none)).toEqual({
      status: "loading",
      attempt: 0,
    })
  })

  it.each(["", null, undefined])(
    "starts in error without a request for %j",
    (src) => {
      expect(hasImageSource(src)).toBe(false)
      expect(initialImageState(src, none)).toEqual({
        status: "error",
        attempt: 0,
        cause: "empty",
      })
    }
  )

  it("starts loaded for a uri that already loaded this session", () => {
    const loaded = new Set(["https://cdn.krew.app/a.jpg"])
    expect(initialImageState("https://cdn.krew.app/a.jpg", loaded)).toEqual({
      status: "loaded",
      attempt: 0,
    })
  })

  it("moves loading → loaded and loading → error", () => {
    const loading = { status: "loading", attempt: 0 } as const
    expect(imageLoadReducer(loading, { type: "load" })).toEqual({
      status: "loaded",
      attempt: 0,
    })
    expect(imageLoadReducer(loading, { type: "fail" })).toEqual({
      status: "error",
      attempt: 0,
      cause: "failed",
    })
  })

  it("retries a failed load with a new attempt, but not an empty src", () => {
    expect(
      imageLoadReducer(
        { status: "error", attempt: 0, cause: "failed" },
        { type: "retry" }
      )
    ).toEqual({ status: "loading", attempt: 1 })

    const empty = initialImageState(null, none)
    expect(imageLoadReducer(empty, { type: "retry" })).toBe(empty)
  })

  it("ignores events that do not apply to the current state", () => {
    const loaded = { status: "loaded", attempt: 0 } as const
    expect(imageLoadReducer(loaded, { type: "fail" })).toBe(loaded)
    expect(imageLoadReducer(loaded, { type: "retry" })).toBe(loaded)
  })
})
