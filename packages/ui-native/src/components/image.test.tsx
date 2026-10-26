import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Image, IMAGE_FADE_MS, type ImageProps } from "./image"
import type { ImageLoadEvent, ImageLoadState } from "./image-state"

const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock("../utils/use-accessibility", () => ({
  useReducedMotion: () => motion.reduced,
}))

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

const dispatch = vi.fn<(event: ImageLoadEvent) => void>()

function withHooks(forcedState?: ImageLoadState) {
  if (!internals) return
  internals.H = {
    useReducer: (
      _reducer: unknown,
      arg: unknown,
      init: (value: unknown) => ImageLoadState
    ) => [forcedState ?? init(arg), dispatch],
    useState: <T,>(init: T) => [init, vi.fn()],
    useCallback: <T,>(fn: T) => fn,
    useContext: () => null,
  }
}

type Node = React.ReactElement<Record<string, unknown>>
type Render = (props: Record<string, unknown>) => Node

const childrenOf = (node: Node) =>
  React.Children.toArray(node.props.children as React.ReactNode) as Node[]

const byTestID = (node: Node, testID: string) =>
  childrenOf(node).find((child) => child.props.testID === testID)

const errorView = (frame: Node) => {
  const element = byTestID(frame, "image-error")
  return element && (element.type as Render)(element.props)
}

const remote = "https://cdn.krew.app/offsite.jpg"

function renderImage(
  props: Partial<
    Omit<ImageProps, "width" | "height" | "aspectRatio" | "fill">
  > = {},
  forcedState?: ImageLoadState
) {
  withHooks(forcedState)
  const outer = Image({
    src: remote,
    alt: "Team offsite",
    width: 64,
    height: 48,
    ...props,
  }) as Node
  return (outer.type as Render)(outer.props)
}

beforeEach(() => {
  motion.reduced = false
})

afterEach(() => {
  if (internals) internals.H = null
  vi.clearAllMocks()
})

describe("Image (Native)", () => {
  it("keys the frame by src so a new src resets to loading", () => {
    withHooks()
    expect(Image({ src: remote, alt: "", width: 1, height: 1 }).key).toBe(
      remote
    )
    expect(Image({ src: null, alt: "", width: 1, height: 1 }).key).toBe("")
  })

  it("keeps expo-image mounted under a hidden skeleton while loading", () => {
    const frame = renderImage()
    const source = byTestID(frame, "image-source")
    const placeholder = byTestID(frame, "image-placeholder")

    expect(frame.props.style).toEqual({ width: 64, height: 48 })
    expect(source?.props.source).toBe(remote)
    expect(source?.props.contentFit).toBe("cover")
    expect(source?.props.priority).toBe("low")
    expect(source?.props.transition).toBe(IMAGE_FADE_MS)
    expect(source?.props.accessibilityLabel).toBe("Team offsite")
    expect(placeholder?.props.importantForAccessibility).toBe(
      "no-hide-descendants"
    )
    expect(placeholder?.props.pointerEvents).toBe("none")
  })

  it("passes priority, fit and recyclingKey to expo-image", () => {
    const source = byTestID(
      renderImage({ priority: true, fit: "contain", recyclingKey: "row-7" }),
      "image-source"
    )

    expect(source?.props.priority).toBe("high")
    expect(source?.props.contentFit).toBe("contain")
    expect(source?.props.recyclingKey).toBe("row-7")
  })

  it("does not fade under Reduce Motion", () => {
    motion.reduced = true
    expect(byTestID(renderImage(), "image-source")?.props.transition).toBe(0)
  })

  it("dispatches load, calls onLoad, and starts the next mount loaded with no fade", () => {
    const onLoad = vi.fn()
    const src = "https://cdn.krew.app/cached.jpg"
    const source = byTestID(renderImage({ src, onLoad }), "image-source")
    ;(source?.props.onLoad as () => void)()

    expect(dispatch).toHaveBeenCalledWith({ type: "load" })
    expect(onLoad).toHaveBeenCalledTimes(1)

    const remounted = renderImage({ src })
    expect(byTestID(remounted, "image-placeholder")).toBeUndefined()
    expect(byTestID(remounted, "image-source")?.props.transition).toBe(0)
  })

  it("dispatches fail and calls onError with the expo-image error", () => {
    const onError = vi.fn()
    const source = byTestID(renderImage({ onError }), "image-source")
    ;(source?.props.onError as (event: { error: string }) => void)({
      error: "404",
    })

    expect(dispatch).toHaveBeenCalledWith({ type: "fail" })
    expect(onError).toHaveBeenCalledWith(new Error("404"))
  })

  it("shows the default error view with an accessibility label", () => {
    const frame = renderImage(
      {},
      { status: "error", attempt: 0, cause: "failed" }
    )
    const error = errorView(frame)

    expect(byTestID(frame, "image-source")).toBeUndefined()
    expect(error).toBeDefined()
    expect(error?.props.accessibilityRole).toBe("image")
    expect(error?.props.accessibilityLabel).toBe(
      "Team offsite (failed to load)"
    )
  })

  it("hides the default error view for a decorative image", () => {
    const error = errorView(
      renderImage({ alt: "" }, { status: "error", attempt: 0, cause: "failed" })
    )

    expect(error?.props.accessible).toBe(false)
    expect(error?.props.importantForAccessibility).toBe("no-hide-descendants")
  })

  it("passes retry to an errorFallback render function", () => {
    const errorFallback = vi.fn(({ retry }: { retry: () => void }) => {
      retry()
      return null
    })
    errorView(
      renderImage(
        { errorFallback },
        { status: "error", attempt: 0, cause: "failed" }
      )
    )

    expect(errorFallback).toHaveBeenCalled()
    expect(dispatch).toHaveBeenCalledWith({ type: "retry" })
  })

  it("remounts expo-image with the attempt as key after a retry", () => {
    const source = byTestID(
      renderImage({}, { status: "loading", attempt: 2 }),
      "image-source"
    )
    expect(source?.key).toBe(".$2")
  })

  it("goes straight to error with no expo-image for an empty src", () => {
    const frame = renderImage({ src: "" })

    expect(byTestID(frame, "image-source")).toBeUndefined()
    expect(byTestID(frame, "image-error")).toBeDefined()
  })

  it("positions a fill frame absolutely and never also relative, so it keeps its size", () => {
    withHooks()
    const outer = Image({ src: remote, alt: "", fill: true }) as Node
    const classes = String(
      (outer.type as Render)(outer.props).props.className
    ).split(" ")

    expect(classes).toContain("absolute")
    expect(classes).toContain("inset-0")
    expect(classes).not.toContain("relative")
    expect(String(renderImage().props.className).split(" ")).toContain(
      "relative"
    )
  })

  it("accepts a bundled asset as src", () => {
    expect(
      byTestID(renderImage({ src: 12 }), "image-source")?.props.source
    ).toBe(12)
  })

  it("renders nothing over the image when placeholder is null", () => {
    expect(
      byTestID(renderImage({ placeholder: null }), "image-placeholder")
    ).toBeUndefined()
  })
})
