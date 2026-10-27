import { type ColorName, colors, illustration, krewMark } from "@krew/tokens"
import { MARK } from "@krew/ui-shared/state-illustration"
import * as React from "react"
import {
  Animated,
  type DimensionValue,
  Easing,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  useColorScheme,
  View,
  type ViewStyle,
} from "react-native"
import Svg, { Circle, G, Path, Rect } from "react-native-svg"
import { Typography } from "../components/typography"
import { useReducedMotion } from "../utils/use-accessibility"

export type IllustrationScheme = "light" | "dark"

export interface IllustrationProps {
  testID?: string
}

export function illustrationColors(scheme: IllustrationScheme) {
  const pick = (name: ColorName) => colors[name][scheme]
  return {
    scheme,
    surface: pick("surface"),
    border: pick("border"),
    text: pick("text"),
    muted: pick("text-muted"),
    brand: pick("brand"),
    brandText: pick("brand-text"),
    brandStrong: pick("brand-strong"),
    attendance: pick("accent-blue"),
    leave: pick("accent-orange"),
    feedback: pick("accent-violet"),
    kudos: pick("accent-pink"),
    pending: pick("status-pending"),
    dot: krewMark.dot,
  }
}

export type IllustrationColors = ReturnType<typeof illustrationColors>

export function useIllustrationColors(): IllustrationColors {
  return illustrationColors(useColorScheme() === "dark" ? "dark" : "light")
}

export function shade(hex: string, factor: number): string {
  const value = Number.parseInt(hex.slice(1), 16)
  const channel = (shift: number) =>
    Math.round(((value >> shift) & 255) * factor)
      .toString(16)
      .padStart(2, "0")
  return `#${channel(16)}${channel(8)}${channel(0)}`
}

export const ART_WIDTH = 280
export const ART_HEIGHT = 330
export const ART_VIEWBOX = `0 0 ${ART_WIDTH} ${ART_HEIGHT}`

export interface ArtFrame {
  scale: number
  offsetX: number
  offsetY: number
}

export function artFrame(width: number, height: number): ArtFrame {
  const scale = Math.max(width / ART_WIDTH, height / ART_HEIGHT)
  return {
    scale,
    offsetX: (width - ART_WIDTH * scale) / 2,
    offsetY: height - ART_HEIGHT * scale,
  }
}

export function useArtFrame(): [
  ArtFrame | null,
  (event: LayoutChangeEvent) => void,
] {
  const [frame, setFrame] = React.useState<ArtFrame | null>(null)
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setFrame(artFrame(width, height))
  }
  return [frame, onLayout]
}

export function useLoop({
  duration,
  delay = 0,
  rest,
}: {
  duration: number
  delay?: number
  rest: number
}): Animated.Value {
  const reducedMotion = useReducedMotion()
  const progress = React.useRef(new Animated.Value(rest)).current

  React.useEffect(() => {
    if (reducedMotion) {
      progress.setValue(rest)
      return
    }
    progress.setValue(0)
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== "web",
        })
      ),
    ])
    animation.start()
    return () => animation.stop()
  }, [delay, duration, progress, reducedMotion, rest])

  return progress
}

export function Art({ children }: { children: React.ReactNode }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={ART_VIEWBOX}
      preserveAspectRatio="xMidYMax slice"
      style={StyleSheet.absoluteFill}
    >
      {children}
    </Svg>
  )
}

export function IllustrationRoot({
  testID,
  onLayout,
  children,
}: {
  testID?: string
  onLayout?: (event: LayoutChangeEvent) => void
  children: React.ReactNode
}) {
  return (
    <View
      testID={testID}
      onLayout={onLayout}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {children}
    </View>
  )
}

export type HairStyle = "short" | "long" | "bun" | "curly" | "turban"
export type Pose = "none" | "wave" | "namaste" | "cup"

export interface PersonProps {
  x: number
  y: number
  scale?: number
  flip?: boolean
  skin: string
  hair: string
  hairStyle: HairStyle
  shirt: string
  pose: Pose
  palette: IllustrationColors
}

function HairBack({ style, color }: { style: HairStyle; color: string }) {
  if (style !== "long") return null
  return (
    <Path
      d="M-29 -118 Q-31 -153 0 -152 Q31 -153 29 -118 L30 -86 Q0 -80 -30 -86Z"
      fill={color}
    />
  )
}

function HairFront({
  style,
  color,
  palette,
}: {
  style: HairStyle
  color: string
  palette: IllustrationColors
}) {
  switch (style) {
    case "short":
      return (
        <Path
          d="M-26 -120 Q-28 -153 0 -151 Q28 -153 26 -120 Q22 -136 4 -138 Q-16 -140 -26 -120Z"
          fill={color}
        />
      )
    case "long":
      return (
        <Path
          d="M-26 -124 Q-22 -149 0 -148 Q23 -149 26 -124 Q12 -138 -4 -135 Q-16 -132 -26 -124Z"
          fill={color}
        />
      )
    case "bun":
      return (
        <G fill={color}>
          <Circle cy={-154} r={11} />
          <Path d="M-26 -120 Q-28 -151 0 -150 Q28 -151 26 -120 Q20 -138 0 -138 Q-20 -138 -26 -120Z" />
        </G>
      )
    case "curly":
      return (
        <G fill={color}>
          <Circle cx={-18} cy={-138} r={11} />
          <Circle cx={-4} cy={-146} r={12} />
          <Circle cx={12} cy={-144} r={11} />
          <Circle cx={22} cy={-132} r={9} />
          <Circle cx={-24} cy={-126} r={8} />
        </G>
      )
    case "turban":
      return (
        <G>
          <Path
            d="M-27 -124 Q-30 -160 0 -158 Q30 -160 27 -124 Q14 -132 0 -131 Q-14 -132 -27 -124Z"
            fill={palette.leave}
          />
          <Circle cy={-140} r={5} fill={palette.kudos} />
        </G>
      )
  }
}

function Arms({
  pose,
  shirt,
  skin,
}: {
  pose: Pose
  shirt: string
  skin: string
}) {
  const sleeve = {
    stroke: shade(shirt, 0.78),
    strokeWidth: 17,
    fill: "none",
    strokeLinecap: "round" as const,
  }
  switch (pose) {
    case "none":
      return null
    case "wave":
      return (
        <G>
          <Path d="M34 -76 Q60 -94 62 -132" {...sleeve} />
          <Circle cx={62} cy={-140} r={10} fill={skin} />
        </G>
      )
    case "namaste":
      return (
        <G>
          <Path d="M-38 -74 Q-42 -40 -12 -54" {...sleeve} />
          <Path d="M38 -74 Q42 -40 12 -54" {...sleeve} />
          <Path d="M-13 -48 Q-11 -88 0 -98 Q11 -88 13 -48 Z" fill={skin} />
          <Path
            d="M0 -96 V-50"
            stroke={illustration.ink}
            strokeOpacity={0.25}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </G>
      )
    case "cup":
      return (
        <G>
          <Path d="M34 -74 Q40 -46 16 -50" {...sleeve} />
          <Path
            d="M6 -78 H30 L27 -52 H9Z"
            fill={colors.surface.light}
            opacity={0.85}
          />
          <Path d="M8 -70 H28 L27 -52 H9Z" fill={illustration.chai} />
          <Circle cx={14} cy={-52} r={9} fill={skin} />
        </G>
      )
  }
}

export function Person({
  x,
  y,
  scale = 1,
  flip = false,
  skin,
  hair,
  hairStyle,
  shirt,
  pose,
  palette,
}: PersonProps) {
  const sx = (flip ? -1 : 1) * scale
  return (
    <G transform={`translate(${x} ${y}) scale(${sx} ${scale})`}>
      <HairBack style={hairStyle} color={hair} />
      <Rect x={-8} y={-102} width={16} height={16} rx={5} fill={skin} />
      <Path
        d="M-44 0 V-50 Q-44 -88 -9 -91 H9 Q44 -88 44 -50 V0 Z"
        fill={shirt}
      />
      <Path d="M-9 -91 Q0 -80 9 -91" fill={skin} opacity={0.9} />
      <Circle cx={-25} cy={-120} r={5} fill={skin} />
      <Circle cx={25} cy={-120} r={5} fill={skin} />
      <Circle cy={-122} r={25} fill={skin} />
      <Circle cx={-8} cy={-122} r={2.6} fill={illustration.ink} />
      <Circle cx={8} cy={-122} r={2.6} fill={illustration.ink} />
      <Path
        d="M-7 -112 Q0 -105 7 -112"
        stroke={illustration.ink}
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      <Circle
        cx={-15}
        cy={-113}
        r={4}
        fill={illustration.blush}
        opacity={0.35}
      />
      <Circle
        cx={15}
        cy={-113}
        r={4}
        fill={illustration.blush}
        opacity={0.35}
      />
      <HairFront style={hairStyle} color={hair} palette={palette} />
      <Arms pose={pose} shirt={shirt} skin={skin} />
    </G>
  )
}

export function Sparkle({
  x,
  y,
  scale = 1,
  color,
}: {
  x: number
  y: number
  scale?: number
  color: string
}) {
  return (
    <Path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z"
      fill={color}
    />
  )
}

export function KrewMark({
  x,
  y,
  size,
}: {
  x: number
  y: number
  size: number
}) {
  const s = size / 1024
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect
        width={MARK.size}
        height={MARK.size}
        rx={MARK.radius}
        fill={krewMark.background}
      />
      <G
        transform={`translate(${MARK.glyph.x}, ${MARK.glyph.y}) scale(${MARK.glyph.scale})`}
      >
        <Path fill={krewMark.letter} d={MARK.glyph.d} />
        <Circle
          cx={MARK.dot.cx}
          cy={MARK.dot.cy}
          r={MARK.dot.r}
          fill={krewMark.dot}
        />
      </G>
    </G>
  )
}

export const POP_STAGGER_MS = 90
const QUICK_SPRING = { damping: 20, stiffness: 220, mass: 0.7 }

export function Pop({
  index,
  style,
  children,
}: {
  index: number
  style?: ViewStyle
  children: React.ReactNode
}) {
  const reducedMotion = useReducedMotion()
  const progress = React.useRef(new Animated.Value(0)).current

  React.useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1)
      return
    }
    progress.setValue(0)
    const animation = Animated.spring(progress, {
      toValue: 1,
      delay: index * POP_STAGGER_MS,
      ...QUICK_SPRING,
      useNativeDriver: Platform.OS !== "web",
    })
    animation.start()
    return () => animation.stop()
  }, [index, progress, reducedMotion])

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 0],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.94, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

export function floatingShadow(scheme: IllustrationScheme): ViewStyle {
  return {
    shadowColor: colors.text.light,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: scheme === "dark" ? 0.35 : 0.08,
    shadowRadius: 16,
    elevation: 4,
  }
}

export interface StickerProps {
  label: string
  left: DimensionValue
  top: DimensionValue
  rotate: number
  index: number
  dot?: ColorName
  palette: IllustrationColors
}

export function Sticker({
  label,
  left,
  top,
  rotate,
  index,
  dot,
  palette,
}: StickerProps) {
  return (
    <Pop index={index} style={{ position: "absolute", left, top }}>
      <View
        className="flex-row items-center gap-1.5 rounded-chip border border-border bg-surface px-3 py-1.5"
        style={[
          floatingShadow(palette.scheme),
          { transform: [{ rotate: `${rotate}deg` }] },
        ]}
      >
        {dot && (
          <View
            testID="sticker-dot"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: colors[dot][palette.scheme] }}
          />
        )}
        <Typography variant="caption-12-medium" color="text">
          {label}
        </Typography>
      </View>
    </Pop>
  )
}
