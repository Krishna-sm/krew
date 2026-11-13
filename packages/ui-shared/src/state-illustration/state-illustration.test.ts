import { describe, expect, it } from "vitest"

import { ART, MARK, markDot, wordmarkDot } from "./geometry"
import { type Loop, loopProps, sample, track } from "./motion"
import * as scenes from "./scenes"

const loop: Loop = {
  durationMs: 1000,
  delayMs: 0,
  easing: "linear",
  rest: 0,
  frames: [
    { at: 0, x: 0, opacity: 1 },
    { at: 0.5, x: -10, opacity: 0.5 },
    { at: 1, x: 0, opacity: 1 },
  ],
}

function loopsIn(value: unknown): Loop[] {
  if (!value || typeof value !== "object") return []
  if ("frames" in value && "durationMs" in value) return [value as Loop]
  return Object.values(value).flatMap(loopsIn)
}

describe("motion", () => {
  it("lists only the props a loop animates", () => {
    expect(loopProps(loop)).toEqual(["x", "opacity"])
  })

  it("tracks a prop across every frame, filling defaults", () => {
    expect(track(loop, "x")).toEqual({
      input: [0, 0.5, 1],
      output: [0, -10, 0],
    })
    expect(track(loop, "scale").output).toEqual([1, 1, 1])
  })

  it("samples between frames", () => {
    expect(sample(loop, 0.25).x).toBeCloseTo(-5)
    expect(sample(loop, 1).opacity).toBe(1)
  })
})

describe("scenes", () => {
  const all = loopsIn(scenes)

  it("every loop runs from 0 to 1 and rests inside it", () => {
    expect(all.length).toBeGreaterThan(10)
    for (const l of all) {
      expect(l.frames[0]?.at).toBe(0)
      expect(l.frames.at(-1)?.at).toBe(1)
      expect(l.rest).toBeGreaterThanOrEqual(0)
      expect(l.rest).toBeLessThanOrEqual(1)
    }
  })

  it("every frame of a loop sets the same props, so web and native interpolate alike", () => {
    for (const l of all) {
      const props = loopProps(l)
      for (const frame of l.frames) {
        expect(props.every((p) => frame[p] !== undefined)).toBe(true)
      }
    }
  })

  it("maps ring progress to the remaining ring and clamps it", () => {
    const { circumference } = scenes.RING_FILL
    expect(scenes.ringFillDashOffset(0)).toBeCloseTo(circumference)
    expect(scenes.ringFillDashOffset(1)).toBe(0)
    expect(scenes.ringFillDashOffset(2)).toBe(0)
    expect(scenes.ringFillDashOffset(-1)).toBeCloseTo(circumference)
  })
})

describe("geometry", () => {
  it("places the mark dot where the app icon draws it", () => {
    const dot = markDot({ x: 0, y: 0, size: MARK.size })
    expect(dot.cx).toBeCloseTo(628.31)
    expect(dot.cy).toBeCloseTo(415.14)
    expect(dot.r).toBeCloseTo(59.25)
  })

  it("scales the wordmark dot with the wordmark", () => {
    const dot = wordmarkDot({ x: 10, y: 0, scale: 0.1 })
    expect(dot.cx).toBeCloseTo(253)
    expect(dot.cy).toBeCloseTo(75.5)
    expect(dot.r).toBeCloseTo(6.8)
  })

  it("keeps the art box 4:3", () => {
    expect(ART.width / ART.height).toBeCloseTo(4 / 3)
  })
})
