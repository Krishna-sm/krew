import { krewMark } from "@krew/tokens"
import {
  ABSENT_DOT_OPACITY,
  ART,
  type Box,
  type CircleShape,
  DIGIT_FOUR,
  holeDash,
  type Loop,
  loopProps,
  MARK,
  type MarkPlacement,
  markScale,
  type MotionEasing,
  type MotionProp,
  sample,
  type Sparkle,
  SPARKLE_PATH,
  sparkleBox,
  type SparkleTone,
  WORDMARK,
  type WordmarkPlacement,
} from "@krew/ui-shared/state-illustration"
import type * as React from "react"
import { cn } from "../lib/utils"

export interface StateIllustrationProps {
  className?: string
}

export const ROLE = {
  brand: "var(--brand)",
  muted: "var(--text-muted)",
  text: "var(--text)",
  border: "var(--border)",
  surface: "var(--surface)",
  bg: "var(--bg)",
  pending: "var(--status-pending)",
  kudos: "var(--accent-pink)",
  feedback: "var(--accent-violet)",
} as const

const TONE: Record<SparkleTone, string> = {
  brand: ROLE.brand,
  kudos: ROLE.kudos,
  feedback: ROLE.feedback,
}

export function StateArt({
  className,
  children,
}: StateIllustrationProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${ART.width} ${ART.height}`}
      aria-hidden="true"
      focusable="false"
      className={cn("krew-illustration block h-auto w-full", className)}
    >
      {children}
    </svg>
  )
}

const CSS_EASING: Record<MotionEasing, string> = {
  linear: "linear",
  "ease-in-out": "ease-in-out",
  "ease-out": "ease-out",
}

function motionStyle(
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

function cssDeclarations(style: React.CSSProperties): string {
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

export function Moving({
  name,
  loop,
  box,
  children,
}: {
  name: string
  loop: Loop
  box: Box
  children: React.ReactNode
}) {
  const style: React.CSSProperties = {
    transformBox: "view-box",
    transformOrigin: `${box.x + box.width / 2}px ${box.y + box.height / 2}px`,
    animation: `${name} ${loop.durationMs}ms ${CSS_EASING[loop.easing]} ${loop.delayMs}ms infinite both`,
    ...motionStyle(loopProps(loop), sample(loop, loop.rest)),
  }
  return (
    <g style={style}>
      <style>{keyframesCss(name, loop)}</style>
      {children}
    </g>
  )
}

export function Mark({ mark }: { mark: MarkPlacement }) {
  const { glyph } = MARK
  return (
    <g transform={`translate(${mark.x} ${mark.y}) scale(${markScale(mark)})`}>
      <rect
        width={MARK.size}
        height={MARK.size}
        rx={MARK.radius}
        fill={krewMark.background}
      />
      <path
        d={glyph.d}
        transform={`translate(${glyph.x} ${glyph.y}) scale(${glyph.scale})`}
        fill={krewMark.letter}
      />
    </g>
  )
}

export function Wordmark({ wordmark }: { wordmark: WordmarkPlacement }) {
  const { glyph } = WORDMARK
  return (
    <g
      transform={`translate(${wordmark.x} ${wordmark.y}) scale(${wordmark.scale})`}
    >
      <path
        d={glyph.d}
        transform={`translate(${glyph.x} ${glyph.y})`}
        style={{ fill: ROLE.text }}
      />
    </g>
  )
}

export function Dot({ circle, fill }: { circle: CircleShape; fill: string }) {
  return <circle cx={circle.cx} cy={circle.cy} r={circle.r} style={{ fill }} />
}

export function AbsentDot({ circle }: { circle: CircleShape }) {
  return (
    <circle
      cx={circle.cx}
      cy={circle.cy}
      r={circle.r}
      fill={krewMark.letter}
      opacity={ABSENT_DOT_OPACITY}
    />
  )
}

export function Socket({ circle }: { circle: CircleShape }) {
  return (
    <circle
      cx={circle.cx}
      cy={circle.cy}
      r={circle.r}
      fill="none"
      stroke={krewMark.dot}
      strokeWidth={circle.r * 0.27}
      strokeDasharray={holeDash(circle.r)}
    />
  )
}

export function DigitFour({
  x,
  y,
  scale,
}: {
  x: number
  y: number
  scale: number
}) {
  return (
    <path
      d={DIGIT_FOUR.d}
      transform={`translate(${x} ${y}) scale(${scale})`}
      style={{ fill: ROLE.text }}
    />
  )
}

export function SparkleShape({
  name,
  sparkle,
}: {
  name: string
  sparkle: Sparkle
}) {
  return (
    <Moving name={name} loop={sparkle.loop} box={sparkleBox(sparkle)}>
      <path
        d={SPARKLE_PATH}
        transform={`translate(${sparkle.x} ${sparkle.y}) scale(${sparkle.scale})`}
        style={{ fill: TONE[sparkle.tone] }}
      />
    </Moving>
  )
}
