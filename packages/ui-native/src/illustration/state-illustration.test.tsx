import { RING_FILL, SIGNAL_HUNT } from "@krew/ui-shared/state-illustration"
import { krewMark } from "@krew/ui-shared/tokens"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { KudosHeartIllustration } from "./empty"
import {
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
} from "./network"
import {
  FallenDotIllustration,
  FourOhFourIllustration,
  WanderingPeriodIllustration,
} from "./not-found"
import { Mark, Moving, Popped, StateArt, Still, Travel } from "./state-kit"
import { ForcedUpdateIllustration, RingFillIllustration } from "./update"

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
    useContext: () => 2,
  }
}

type Node = { type: unknown; props: Record<string, unknown> }

const render = (element: unknown) => element as Node

function layers(root: Node): Node[] {
  return React.Children.toArray(root.props.children as React.ReactNode).filter(
    (child): child is React.ReactElement<Record<string, unknown>> =>
      React.isValidElement(child)
  )
}

const ofType = (root: Node, type: unknown) =>
  layers(root).filter((layer) => layer.type === type)

describe("state illustrations (native)", () => {
  const cases = [
    ["signal hunt", SignalHuntIllustration, "illustration-signal-hunt"],
    ["unplugged dot", UnpluggedDotIllustration, "illustration-unplugged-dot"],
    ["radar", RadarIllustration, "illustration-radar"],
    ["kudos heart", KudosHeartIllustration, "illustration-kudos-heart"],
    ["404", FourOhFourIllustration, "illustration-four-oh-four"],
    ["fallen dot", FallenDotIllustration, "illustration-fallen-dot"],
    [
      "wandering period",
      WanderingPeriodIllustration,
      "illustration-wandering-period",
    ],
    ["ring fill", RingFillIllustration, "illustration-ring-fill"],
    ["forced update", ForcedUpdateIllustration, "illustration-forced-update"],
  ] as const

  it.each(cases)(
    "%s draws still art and at least one moving layer",
    (_, Illustration, testID) => {
      const root = render(Illustration({}))

      expect(root.type).toBe(StateArt)
      expect(root.props.testID).toBe(testID)
      expect(ofType(root, Still).length).toBeGreaterThan(0)
      expect(ofType(root, Moving).length).toBeGreaterThan(0)
    }
  )

  it("signal hunt animates every arc while offline and none once online", () => {
    const offline = render(SignalHuntIllustration({}))
    const online = render(SignalHuntIllustration({ status: "online" }))

    expect(ofType(offline, Moving)).toHaveLength(SIGNAL_HUNT.arcs.length + 1)
    expect(ofType(online, Moving)).toHaveLength(0)
  })

  it("signal hunt shortens the arc loop while reconnecting", () => {
    const root = render(SignalHuntIllustration({ status: "reconnecting" }))
    const durations = ofType(root, Moving).map(
      (layer) => (layer.props.loop as { durationMs: number }).durationMs
    )

    expect(durations).toContain(SIGNAL_HUNT.reconnectingDurationMs)
  })

  it("unplugged dot bobs while offline and travels home once online", () => {
    expect(ofType(render(UnpluggedDotIllustration({})), Travel)).toHaveLength(0)
    expect(
      ofType(render(UnpluggedDotIllustration({ status: "online" })), Travel)
    ).toHaveLength(1)
  })

  it("ring fill spins a comet until progress is known, then pops a check when done", () => {
    const idle = render(RingFillIllustration({}))
    const half = render(RingFillIllustration({ progress: 0.5 }))
    const done = render(RingFillIllustration({ progress: 1 }))

    expect(ofType(idle, Moving)).toHaveLength(1)
    expect(ofType(half, Moving)).toHaveLength(0)
    expect(ofType(half, Popped)).toHaveLength(0)
    expect(ofType(done, Popped)).toHaveLength(1)
    expect(JSON.stringify(half.props.children)).toContain(
      String(RING_FILL.circumference / 2)
    )
  })

  it("draws the mark in the fixed brand colors", () => {
    const mark = JSON.stringify(Mark({ mark: { x: 0, y: 0, size: 64 } }))

    expect(mark).toContain(krewMark.background)
    expect(mark).toContain(krewMark.letter)
  })
})

describe("StateArt", () => {
  it("is a decorative 4:3 box that takes a className", () => {
    const root = render(
      StateArt({ testID: "art", className: "w-40", children: null })
    )

    expect(root.props.className).toBe("w-40")
    expect(root.props.accessibilityElementsHidden).toBe(true)
    expect(root.props.style).toEqual({ width: "100%", aspectRatio: 4 / 3 })
  })
})

describe("Moving", () => {
  it("places its layer on the art box, scaled to the measured width", () => {
    const loop = {
      durationMs: 1000,
      delayMs: 0,
      easing: "linear" as const,
      rest: 0,
      frames: [
        { at: 0, x: 0 },
        { at: 1, x: 10 },
      ],
    }
    const layer = render(
      Moving({
        loop,
        box: { x: 10, y: 20, width: 30, height: 40 },
        children: null,
      })
    )
    const [placed] = layer.props.style as [Record<string, number>]

    expect(placed).toEqual({
      position: "absolute",
      left: 20,
      top: 40,
      width: 60,
      height: 80,
    })
  })
})
