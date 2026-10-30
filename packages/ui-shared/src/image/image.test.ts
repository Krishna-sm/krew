import { describe, expect, it } from "vitest"
import {
  IMAGE_FITS,
  IMAGE_RADII,
  imageLoadReducer,
  type ImageLoadState,
} from "./index"

describe("image shared", () => {
  it("defines image radii and fits", () => {
    expect(IMAGE_RADII).toEqual(["none", "button", "card", "sheet", "chip"])
    expect(IMAGE_FITS).toEqual(["cover", "contain"])
  })

  it("handles image load reducer transitions", () => {
    const initial: ImageLoadState = { status: "loading", attempt: 0 }
    const loaded = imageLoadReducer(initial, { type: "load" })
    expect(loaded).toEqual({ status: "loaded", attempt: 0 })

    const failed = imageLoadReducer(initial, { type: "fail" })
    expect(failed).toEqual({ status: "error", attempt: 0, cause: "failed" })

    const retried = imageLoadReducer(failed, { type: "retry" })
    expect(retried).toEqual({ status: "loading", attempt: 1 })
  })
})
