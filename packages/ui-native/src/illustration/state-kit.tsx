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
  type Sparkle,
  SPARKLE_PATH,
  sparkleBox,
  type SparkleTone,
  track,
  WORDMARK,
  type WordmarkPlacement,
} from "@krew/ui-shared/state-illustration"
import { springs } from "@krew/ui-shared/tokens"
import * as React from "react"
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from "react-native"
import Svg, { Circle, G, Path, Rect } from "react-native-svg"

import { useReducedMotion } from "../hooks/use-reduced-motion"
import type { IllustrationColors } from "../internal/illustration"
import { useTheme } from "../theme"
import { Pop, useLoop } from "./kit"

export interface StateIllustrationProps {
  testID?: string
  className?: string
}

const ScaleContext = React.createContext<number | null>(null)

export function StateArt({
  testID,
  className,
  children,
}: StateIllustrationProps & { children: React.ReactNode }) {
  const [scale, setScale] = React.useState<number | null>(null)
  const onLayout = (event: LayoutChangeEvent) =>
    setScale(event.nativeEvent.layout.width / ART.width)

  return (
    <View
      testID={testID}
      className={className}
      onLayout={onLayout}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: "100%", aspectRatio: ART.width / ART.height }}
    >
      <Pop index={0} style={StyleSheet.absoluteFill}>
        <ScaleContext.Provider value={scale}>{children}</ScaleContext.Provider>
      </Pop>
    </View>
  )
}

const viewBox = (box: Box) => `${box.x} ${box.y} ${box.width} ${box.height}`

const placed = (box: Box, scale: number) => ({
  position: "absolute" as const,
  left: box.x * scale,
  top: box.y * scale,
  width: box.width * scale,
  height: box.height * scale,
})

export function Still({ children }: { children: React.ReactNode }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${ART.width} ${ART.height}`}
      style={StyleSheet.absoluteFill}
    >
      {children}
    </Svg>
  )
}

const EASING: Record<MotionEasing, (t: number) => number> = {
  linear: Easing.linear,
  "ease-in-out": Easing.inOut(Easing.ease),
  "ease-out": Easing.out(Easing.ease),
}

function loopStyle(progress: Animated.Value, loop: Loop, scale: number) {
  const props = loopProps(loop)
  const easing = EASING[loop.easing]
  const value = (prop: "x" | "y" | "scale" | "opacity", unit: number) => {
    const { input, output } = track(loop, prop)
    return progress.interpolate({
      inputRange: input,
      outputRange: output.map((v) => v * unit),
      easing,
    })
  }
  const rotate = () => {
    const { input, output } = track(loop, "rotate")
    return progress.interpolate({
      inputRange: input,
      outputRange: output.map((v) => `${v}deg`),
      easing,
    })
  }
  return {
    ...(props.includes("opacity") && { opacity: value("opacity", 1) }),
    transform: [
      ...(props.includes("x") ? [{ translateX: value("x", scale) }] : []),
      ...(props.includes("y") ? [{ translateY: value("y", scale) }] : []),
      ...(props.includes("scale") ? [{ scale: value("scale", 1) }] : []),
      ...(props.includes("rotate") ? [{ rotate: rotate() }] : []),
    ],
  }
}

export function Moving({
  loop,
  box,
  children,
}: {
  loop: Loop
  box: Box
  children: React.ReactNode
}) {
  const scale = React.useContext(ScaleContext)
  const progress = useLoop({
    duration: loop.durationMs,
    delay: loop.delayMs,
    rest: loop.rest,
  })
  if (scale === null) return null

  return (
    <Animated.View
      testID="state-illustration-moving"
      style={[placed(box, scale), loopStyle(progress, loop, scale)]}
    >
      <Svg width="100%" height="100%" viewBox={viewBox(box)}>
        {children}
      </Svg>
    </Animated.View>
  )
}

export function Travel({
  box,
  to,
  children,
}: {
  box: Box
  to: { x: number; y: number; scale: number }
  children: React.ReactNode
}) {
  const scale = React.useContext(ScaleContext)
  const reducedMotion = useReducedMotion()
  const progress = React.useRef(new Animated.Value(0)).current

  React.useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1)
      return
    }
    const animation = Animated.spring(progress, {
      toValue: 1,
      ...springs.bouncy,
      useNativeDriver: Platform.OS !== "web",
    })
    animation.start()
    return () => animation.stop()
  }, [progress, reducedMotion])

  if (scale === null) return null
  const along = (end: number) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [1, end] })
  const shift = (end: number) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [0, end * scale] })

  return (
    <Animated.View
      style={[
        placed(box, scale),
        {
          transform: [
            { translateX: shift(to.x) },
            { translateY: shift(to.y) },
            { scale: along(to.scale) },
          ],
        },
      ]}
    >
      <Svg width="100%" height="100%" viewBox={viewBox(box)}>
        {children}
      </Svg>
    </Animated.View>
  )
}

export function Popped({
  box,
  children,
}: {
  box: Box
  children: React.ReactNode
}) {
  const scale = React.useContext(ScaleContext)
  if (scale === null) return null

  return (
    <Pop index={0} style={placed(box, scale)}>
      <Svg width="100%" height="100%" viewBox={viewBox(box)}>
        {children}
      </Svg>
    </Pop>
  )
}

export function Mark({ mark }: { mark: MarkPlacement }) {
  const { krewMark } = useTheme()
  const { glyph } = MARK
  return (
    <G transform={`translate(${mark.x} ${mark.y}) scale(${markScale(mark)})`}>
      <Rect
        width={MARK.size}
        height={MARK.size}
        rx={MARK.radius}
        fill={krewMark.background}
      />
      <Path
        d={glyph.d}
        transform={`translate(${glyph.x} ${glyph.y}) scale(${glyph.scale})`}
        fill={krewMark.letter}
      />
    </G>
  )
}

export function Wordmark({
  wordmark,
  color,
}: {
  wordmark: WordmarkPlacement
  color: string
}) {
  const { glyph } = WORDMARK
  return (
    <G
      transform={`translate(${wordmark.x} ${wordmark.y}) scale(${wordmark.scale})`}
    >
      <Path
        d={glyph.d}
        transform={`translate(${glyph.x} ${glyph.y})`}
        fill={color}
      />
    </G>
  )
}

export function Dot({ circle, fill }: { circle: CircleShape; fill: string }) {
  return <Circle cx={circle.cx} cy={circle.cy} r={circle.r} fill={fill} />
}

export function AbsentDot({ circle }: { circle: CircleShape }) {
  const { krewMark } = useTheme()
  return (
    <Circle
      cx={circle.cx}
      cy={circle.cy}
      r={circle.r}
      fill={krewMark.letter}
      opacity={ABSENT_DOT_OPACITY}
    />
  )
}

export function Socket({ circle }: { circle: CircleShape }) {
  const { krewMark } = useTheme()
  return (
    <Circle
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
  color,
}: {
  x: number
  y: number
  scale: number
  color: string
}) {
  return (
    <Path
      d={DIGIT_FOUR.d}
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill={color}
    />
  )
}

function tone(palette: IllustrationColors, value: SparkleTone): string {
  const tones: Record<SparkleTone, string> = {
    brand: palette.brand,
    kudos: palette.kudos,
    feedback: palette.feedback,
  }
  return tones[value]
}

export function SparkleShape({
  sparkle,
  palette,
}: {
  sparkle: Sparkle
  palette: IllustrationColors
}) {
  return (
    <Moving loop={sparkle.loop} box={sparkleBox(sparkle)}>
      <Path
        d={SPARKLE_PATH}
        transform={`translate(${sparkle.x} ${sparkle.y}) scale(${sparkle.scale})`}
        fill={tone(palette, sparkle.tone)}
      />
    </Moving>
  )
}
