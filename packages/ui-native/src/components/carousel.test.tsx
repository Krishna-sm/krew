import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import {
  isAutoPlaying,
  loopedOffset,
  nextIndex,
  scrollPage,
  slideFromOffset,
} from "../internal/carousel"
import { Carousel } from "./carousel"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

function withContext(value: Record<string, unknown>) {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(val: T) => [val, vi.fn()],
      useEffect: vi.fn(),
      useContext: () => value,
    }
  }
}

type Node = { props: Record<string, unknown> }

describe("nextIndex", () => {
  it("moves forward and loops to the first slide", () => {
    expect(nextIndex(0, 4)).toBe(1)
    expect(nextIndex(3, 4)).toBe(0)
    expect(nextIndex(0, 0)).toBe(0)
  })
})

describe("slideFromOffset", () => {
  it("rounds to the nearest page and maps the loop copy to the first slide", () => {
    expect(slideFromOffset(0, 300, 4)).toBe(0)
    expect(slideFromOffset(460, 300, 4)).toBe(2)
    expect(slideFromOffset(1200, 300, 4)).toBe(0)
    expect(slideFromOffset(-40, 300, 4)).toBe(0)
    expect(slideFromOffset(300, 0, 4)).toBe(0)
  })
})

describe("scrollPage", () => {
  it("keeps moving forward onto the loop copy when wrapping from the last slide", () => {
    expect(scrollPage(3, 0, 4)).toBe(4)
  })

  it("scrolls straight to any other slide", () => {
    expect(scrollPage(0, 1, 4)).toBe(1)
    expect(scrollPage(2, 0, 4)).toBe(0)
    expect(scrollPage(0, 0, 1)).toBe(0)
  })
})

describe("loopedOffset", () => {
  it("jumps back to the real first slide once the loop copy is reached", () => {
    expect(loopedOffset(1200, 300, 4)).toBe(0)
    expect(loopedOffset(1199.8, 300, 4)).toBeCloseTo(-0.2)
  })

  it("leaves every other offset alone", () => {
    expect(loopedOffset(900, 300, 4)).toBeNull()
    expect(loopedOffset(1100, 300, 4)).toBeNull()
    expect(loopedOffset(300, 300, 1)).toBeNull()
  })
})

describe("isAutoPlaying", () => {
  const base = {
    autoPlayMs: 4000,
    count: 4,
    dragging: false,
    reducedMotion: false,
    screenReader: false,
  }

  it("plays when enabled with more than one slide", () => {
    expect(isAutoPlaying(base)).toBe(true)
  })

  it.each([
    ["auto-play is off", { autoPlayMs: undefined }],
    ["there is one slide", { count: 1 }],
    ["the person is dragging", { dragging: true }],
    ["Reduce Motion is on", { reducedMotion: true }],
    ["a screen reader is on", { screenReader: true }],
  ])("stops when %s", (_, override) => {
    expect(isAutoPlaying({ ...base, ...override })).toBe(false)
  })
})

describe("Carousel.Pagination", () => {
  it("renders one named dot per slide and marks the current one", () => {
    const goTo = vi.fn()
    withContext({
      index: 1,
      count: 3,
      autoPlaying: false,
      autoPlayMs: 0,
      goTo,
    })

    const element = Carousel.Pagination({}) as unknown as Node
    const dots = element.props.children as Node[]

    expect(dots).toHaveLength(3)
    expect(dots.map((d) => d.props.accessibilityLabel)).toEqual([
      "Slide 1 of 3",
      "Slide 2 of 3",
      "Slide 3 of 3",
    ])
    expect(dots.map((d) => d.props.accessibilityState)).toEqual([
      { selected: false },
      { selected: true },
      { selected: false },
    ])

    const onPress = dots[2]?.props.onPress as () => void
    onPress()
    expect(goTo).toHaveBeenCalledWith(2)
  })
})

describe("Carousel subcomponents", () => {
  it("throw outside a Carousel", () => {
    withContext(null as unknown as Record<string, unknown>)
    expect(() => Carousel.Pagination({})).toThrow(
      "[Carousel] Subcomponents must be used within a <Carousel>."
    )
  })
})
