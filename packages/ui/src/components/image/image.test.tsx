// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "../button"
import { Typography } from "../typography"
import {
  Image,
  ImageProvider,
  type ImageComponentProps,
  type ImageProps,
} from "./image"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function mockBrowserCache(complete: boolean, naturalWidth: number) {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(
    complete
  )
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(
    naturalWidth
  )
}

beforeEach(() => {
  mockBrowserCache(false, 0)
  container = document.createElement("div")
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})

function render(ui: React.ReactNode) {
  act(() => root.render(ui))
}

const photo = { src: "/team.jpg", alt: "Team offsite", width: 64, height: 48 }

type OverrideProps = Partial<
  Omit<ImageProps, "width" | "height" | "aspectRatio" | "fill">
>

function renderImage(props: OverrideProps = {}) {
  render(<Image {...photo} {...props} />)
}

const img = () => container.querySelector("img")
const skeleton = () => container.querySelector(".skeleton-shimmer")

function fire(type: "load" | "error") {
  const element = img()
  if (!element) throw new Error("no <img> to fire on")
  act(() => {
    element.dispatchEvent(new Event(type))
  })
}

describe("Image (Web)", () => {
  it("keeps the image in the DOM, hidden, under a skeleton while loading", () => {
    renderImage()

    expect(img()?.getAttribute("src")).toBe("/team.jpg")
    expect(img()?.getAttribute("alt")).toBe("Team offsite")
    expect(img()?.className).toContain("opacity-0")
    expect(skeleton()).not.toBeNull()
    expect(skeleton()?.parentElement?.getAttribute("aria-hidden")).toBe("true")
  })

  it("is lazy and async by default", () => {
    renderImage()

    expect(img()?.getAttribute("loading")).toBe("lazy")
    expect(img()?.getAttribute("decoding")).toBe("async")
  })

  it("loads eagerly with high fetch priority when priority is set", () => {
    renderImage({ priority: true })

    expect(img()?.getAttribute("loading")).toBe("eager")
    expect(img()?.getAttribute("fetchpriority")).toBe("high")
  })

  it("reserves its box from width and height", () => {
    renderImage()

    const box = container.querySelector<HTMLDivElement>("div")
    expect(box?.style.width).toBe("64px")
    expect(box?.style.height).toBe("48px")
  })

  it("fades the image in and drops the placeholder on load", () => {
    const onLoad = vi.fn()
    renderImage({ onLoad })
    fire("load")

    expect(img()?.className).toContain("opacity-100")
    expect(skeleton()).toBeNull()
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it("shows the default error view with an accessible label on failure", () => {
    const onError = vi.fn()
    renderImage({ onError })
    fire("error")

    expect(img()).toBeNull()
    const error = container.querySelector('[role="img"]')
    expect(error?.getAttribute("aria-label")).toBe(
      "Team offsite (failed to load)"
    )
    expect(error?.querySelector("svg")).not.toBeNull()
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it("hides the error view from screen readers for a decorative image", () => {
    renderImage({ alt: "" })
    fire("error")

    expect(container.querySelector('[role="img"]')).toBeNull()
    expect(container.querySelector('[aria-hidden="true"] svg')).not.toBeNull()
  })

  it("passes retry to an errorFallback render function and reloads on retry", () => {
    renderImage({
      errorFallback: ({ retry }) => (
        <Button variant="secondary" size="sm" onClick={retry}>
          Retry
        </Button>
      ),
    })
    fire("error")

    const button = container.querySelector("button")
    expect(button?.textContent).toBe("Retry")
    expect(button?.closest('[role="group"]')?.getAttribute("aria-label")).toBe(
      "Team offsite (failed to load)"
    )

    act(() => button?.click())

    expect(container.querySelector("button")).toBeNull()
    expect(img()?.className).toContain("opacity-0")
    expect(skeleton()).not.toBeNull()
  })

  it("renders a custom placeholder", () => {
    renderImage({
      placeholder: <Typography data-testid="custom">Loading</Typography>,
    })

    expect(container.querySelector('[data-testid="custom"]')).not.toBeNull()
    expect(skeleton()).toBeNull()
  })

  it("renders nothing over the image when placeholder is null", () => {
    renderImage({ placeholder: null })

    expect(img()).not.toBeNull()
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it("goes straight to error with no request when src is empty", () => {
    for (const src of ["", null, undefined]) {
      renderImage({ src })

      expect(img()).toBeNull()
      expect(container.querySelector('[role="img"]')).not.toBeNull()
    }
  })

  it("resets to loading when src changes", () => {
    renderImage()
    fire("load")
    renderImage({ src: "/other.jpg" })

    expect(img()?.getAttribute("src")).toBe("/other.jpg")
    expect(img()?.className).toContain("opacity-0")
    expect(skeleton()).not.toBeNull()
  })

  it("starts loaded with no placeholder when the browser already has the image", () => {
    mockBrowserCache(true, 64)
    const onLoad = vi.fn()
    renderImage({ onLoad })

    expect(img()?.className).toContain("opacity-100")
    expect(skeleton()).toBeNull()
    fire("load")
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it("shows the error view when the image failed before hydration", () => {
    mockBrowserCache(true, 0)
    renderImage()

    expect(img()).toBeNull()
    expect(container.querySelector('[role="img"]')).not.toBeNull()
  })

  it("renders through the component registered with ImageProvider", () => {
    const received: ImageComponentProps[] = []
    function Recorder(props: ImageComponentProps) {
      received.push(props)
      return <div data-testid="adapter" />
    }

    render(
      <ImageProvider component={Recorder}>
        <Image {...photo} priority />
      </ImageProvider>
    )

    expect(container.querySelector('[data-testid="adapter"]')).not.toBeNull()
    expect(img()).toBeNull()
    expect(received.at(-1)).toMatchObject({
      src: "/team.jpg",
      alt: "Team offsite",
      sizes: "64px",
      priority: true,
    })
  })
})
