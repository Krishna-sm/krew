import { colors, krewMark } from "@krew/ui-shared/tokens"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import {
  artFrame,
  CREW_RING_MEMBERS,
  illustrationColors,
  NAMASTE_GREETINGS,
  orbitPosition,
  shade,
  STEAM_DURATION_MS,
  STEAM_WISPS,
} from "../internal/illustration"
import { ChaiIllustration } from "./chai"
import { CrewRingIllustration } from "./crew-ring"
import { Pop, Sticker } from "./kit"
import { NamasteIllustration } from "./namaste"
import { PostcardIllustration } from "./postcard"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

if (internals) {
  internals.H = {
    useRef: <T,>(val: T) => ({ current: val }),
    useState: <T,>(val: T) => [val, vi.fn()],
    useEffect: vi.fn(),
  }
}

type Node = { type: unknown; props: Record<string, unknown> }

function childrenOf(node: Node): Node[] {
  return React.Children.toArray(node.props.children as React.ReactNode).filter(
    (child): child is React.ReactElement<Record<string, unknown>> =>
      React.isValidElement(child)
  )
}

describe("illustrationColors", () => {
  it("resolves every role from the matching token mode", () => {
    const light = illustrationColors("light")
    const dark = illustrationColors("dark")

    expect(light.surface).toBe(colors.surface.light)
    expect(dark.surface).toBe(colors.surface.dark)
    expect(light.kudos).toBe(colors["accent-pink"].light)
    expect(dark.brandStrong).toBe(colors["brand-strong"].dark)
  })

  it("keeps the presence dot the same in both modes", () => {
    expect(illustrationColors("light").dot).toBe(illustrationColors("dark").dot)
  })
})

describe("krewMark", () => {
  it("uses the fixed brand colors from design.md §9 in every mode", () => {
    expect(krewMark).toEqual({
      background: colors["brand-strong"].light,
      letter: colors.surface.light,
      dot: colors.brand.dark,
    })
  })
})

describe("shade", () => {
  it("darkens each channel by the factor", () => {
    expect(shade("#ffffff", 0.5)).toBe("#808080")
    expect(shade("#3b6fe0", 1)).toBe("#3b6fe0")
    expect(shade("#000000", 0.78)).toBe("#000000")
  })
})

describe("illustrations", () => {
  const cases = [
    ["namaste", NamasteIllustration, "illustration-namaste"],
    ["crew ring", CrewRingIllustration, "illustration-crew-ring"],
    ["chai", ChaiIllustration, "illustration-chai"],
    ["postcard", PostcardIllustration, "illustration-postcard"],
  ] as const

  it.each(cases)("%s renders a decorative root", (_, Illustration, testID) => {
    const root = Illustration({}) as unknown as Node

    expect(root.props.testID).toBe(testID)
  })

  it("namaste shows one sticker per greeting, staggered after the art", () => {
    const root = NamasteIllustration({}) as unknown as Node
    const stickers = childrenOf(root).filter((child) => child.type === Sticker)

    expect(stickers).toHaveLength(NAMASTE_GREETINGS.length)
    expect(stickers.map((s) => s.props.index)).toEqual([1, 2, 3, 4, 5])
  })

  it("crew ring places six members", () => {
    expect(CREW_RING_MEMBERS).toHaveLength(6)
  })

  it("postcard pops in and carries a custom message", () => {
    const root = PostcardIllustration({
      message: "Welcome, Aarav!",
    }) as unknown as Node
    const pop = childrenOf(root).find((child) => child.type === Pop)

    expect(pop).toBeDefined()
    expect(JSON.stringify(pop?.props.children)).toContain("Welcome, Aarav!")
  })
})

describe("Pop", () => {
  it("positions its children and animates opacity, lift and scale", () => {
    const element = Pop({
      index: 2,
      style: { position: "absolute", left: "10%" },
      children: null,
    }) as unknown as Node
    const [position, animated] = element.props.style as [
      Record<string, unknown>,
      { transform: Array<Record<string, unknown>> },
    ]

    expect(position).toEqual({ position: "absolute", left: "10%" })
    expect(animated).toHaveProperty("opacity")
    expect(animated.transform.map((t) => Object.keys(t)[0])).toEqual([
      "translateY",
      "scale",
    ])
  })
})

describe("Sticker", () => {
  it("draws a status dot only when a dot color is given", () => {
    const palette = illustrationColors("light")
    const base = {
      label: "4:00 PM",
      left: "6%",
      top: "8%",
      rotate: -4,
      index: 1,
      palette,
    } as const

    const withDot = Sticker({
      ...base,
      dot: "accent-orange",
    }) as unknown as Node
    const withoutDot = Sticker(base) as unknown as Node

    expect(JSON.stringify(withDot.props.children)).toContain("sticker-dot")
    expect(JSON.stringify(withoutDot.props.children)).not.toContain(
      "sticker-dot"
    )
  })
})

describe("artFrame", () => {
  it("maps the 280x330 art onto the box like preserveAspectRatio slice, anchored bottom-center", () => {
    expect(artFrame(280, 330)).toEqual({ scale: 1, offsetX: 0, offsetY: 0 })
    expect(artFrame(560, 330)).toEqual({ scale: 2, offsetX: 0, offsetY: -330 })
    expect(artFrame(280, 660)).toEqual({ scale: 2, offsetX: -140, offsetY: 0 })
  })
})

describe("chai steam", () => {
  it("staggers the wisps across one rise so the steam never stops", () => {
    const delays = STEAM_WISPS.map((w) => w.delay)
    expect(new Set(delays).size).toBe(STEAM_WISPS.length)
    expect(Math.max(...delays)).toBeLessThan(STEAM_DURATION_MS)
  })

  it("measures its box so the wisps can sit over the art", () => {
    const root = ChaiIllustration({}) as unknown as Node
    expect(typeof root.props.onLayout).toBe("function")
  })
})

describe("crew ring orbit", () => {
  it("spaces members evenly on the ring, starting at the top", () => {
    const top = orbitPosition(0, 6)
    const bottom = orbitPosition(3, 6)

    expect(top.x).toBeCloseTo(136)
    expect(top.y).toBeCloseTo(30)
    expect(bottom.x).toBeCloseTo(136)
    expect(bottom.y).toBeCloseTo(242)
  })

  it("measures its box so the orbit can be placed over the art", () => {
    const root = CrewRingIllustration({}) as unknown as Node
    expect(typeof root.props.onLayout).toBe("function")
  })
})
