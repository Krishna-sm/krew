import {
  type Loop,
  loopProps,
  type MotionProp,
  sample,
} from "@krew/ui-shared/state-illustration"
import type * as React from "react"

export function motionStyle(
  props: MotionProp[],
  values: Record<MotionProp, number>
): React.CSSProperties {
  return {
    ...((props.includes("x") || props.includes("y")) && {
      translate: `${values.x}px ${values.y}px`,
    }),
    ...(props.includes("scale") && { scale: String(values.scale) }),
    ...(props.includes("rotate") && { rotate: `${values.rotate}deg` }),
    ...(props.includes("opacity") && { opacity: values.opacity }),
  }
}

export function cssDeclarations(style: React.CSSProperties): string {
  return Object.entries(style)
    .map(([key, value]) => `${key}:${String(value)}`)
    .join(";")
}

export function keyframesCss(name: string, loop: Loop): string {
  const props = loopProps(loop)
  const frames = loop.frames
    .map(
      (frame) =>
        `${frame.at * 100}%{${cssDeclarations(motionStyle(props, sample(loop, frame.at)))}}`
    )
    .join("")
  return `@keyframes ${name}{${frames}}`
}
