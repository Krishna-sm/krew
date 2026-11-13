import { krewMark } from "@krew/ui-shared/tokens"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { keyframesCss } from "../internal/keyframes"
import { KudosHeartIllustration } from "./empty"
import { ErrorIllustration } from "./error"
import {
  RadarIllustration,
  SignalHuntIllustration,
  UnpluggedDotIllustration,
} from "./network"
import {
  FallenDotIllustration,
  FourOhFourIllustration,
  NotFoundIllustration,
  WanderingPeriodIllustration,
} from "./not-found"

const cases = [
  ["SignalHunt", SignalHuntIllustration],
  ["UnpluggedDot", UnpluggedDotIllustration],
  ["Radar", RadarIllustration],
  ["KudosHeart", KudosHeartIllustration],
  ["FourOhFour", FourOhFourIllustration],
  ["NotFound", NotFoundIllustration],
  ["Error", ErrorIllustration],
  ["FallenDot", FallenDotIllustration],
  ["WanderingPeriod", WanderingPeriodIllustration],
] as const

describe("state illustrations (web)", () => {
  it.each(cases)(
    "%s is a decorative 240x180 svg led by the krew mark",
    (_, Illustration) => {
      const html = renderToString(<Illustration className="w-40" />)

      expect(html).toContain('viewBox="0 0 240 180"')
      expect(html).toContain('aria-hidden="true"')
      expect(html).toContain("krew-illustration")
      expect(html).toContain("w-40")
      expect(html).toContain("@keyframes")
    }
  )

  it("colors the mark from the fixed brand tokens", () => {
    const html = renderToString(<SignalHuntIllustration />)

    expect(html).toContain(`fill="${krewMark.background}"`)
    expect(html).toContain(`fill="${krewMark.letter}"`)
  })

  it("renders NotFoundIllustration with design tokens and 404 badge", () => {
    const html = renderToString(<NotFoundIllustration />)

    expect(html).toContain("var(--surface)")
    expect(html).toContain("var(--brand)")
    expect(html).toContain("var(--border)")
    expect(html).toContain("404")
  })

  it("renders ErrorIllustration with design tokens and error status", () => {
    const html = renderToString(<ErrorIllustration />)

    expect(html).toContain("var(--surface)")
    expect(html).toContain("var(--status-rejected)")
    expect(html).toContain("var(--border)")
    expect(html).toContain("ERROR")
  })

  it("signal hunt stops searching and turns brand once online", () => {
    const offline = renderToString(<SignalHuntIllustration />)
    const online = renderToString(<SignalHuntIllustration status="online" />)

    expect(offline).toContain("krew-signal-arc-0")
    expect(online).not.toContain("krew-signal-arc-0")
    expect(online).toContain("var(--brand)")
  })

  it("signal hunt searches twice as fast while reconnecting", () => {
    const html = renderToString(
      <SignalHuntIllustration status="reconnecting" />
    )

    expect(html).toContain("krew-signal-arc-0 900ms")
  })

  it("unplugged dot travels back into its socket once online", () => {
    const offline = renderToString(<UnpluggedDotIllustration />)
    const online = renderToString(<UnpluggedDotIllustration status="online" />)

    expect(offline).toContain("translate:0px 0px")
    expect(online).not.toContain("translate:0px 0px")
    expect(online).not.toContain("krew-unplugged-bob")
  })

  it("radar rings turn brand once online", () => {
    expect(renderToString(<RadarIllustration />)).not.toContain("var(--brand)")
    expect(renderToString(<RadarIllustration status="online" />)).toContain(
      "var(--brand)"
    )
  })
})

describe("keyframesCss", () => {
  it("writes one stop per frame with only the animated props", () => {
    const css = keyframesCss("demo", {
      durationMs: 1000,
      delayMs: 0,
      easing: "linear",
      rest: 0,
      frames: [
        { at: 0, x: 0 },
        { at: 0.5, x: -4 },
        { at: 1, x: 0 },
      ],
    })

    expect(css).toBe(
      "@keyframes demo{0%{translate:0px 0px}50%{translate:-4px 0px}100%{translate:0px 0px}}"
    )
  })
})
