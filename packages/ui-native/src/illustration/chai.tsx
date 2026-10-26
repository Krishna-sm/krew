import { colors, illustration } from "@krew/tokens"
import { Animated } from "react-native"
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg"
import {
  Art,
  IllustrationRoot,
  Sparkle,
  Sticker,
  useArtFrame,
  useIllustrationColors,
  useLoop,
  type ArtFrame,
  type IllustrationColors,
  type IllustrationProps,
} from "./kit"

function Glass({
  x,
  rotate,
  palette,
}: {
  x: number
  rotate: number
  palette: IllustrationColors
}) {
  return (
    <G transform={`translate(${x} 236) rotate(${rotate})`}>
      <Path
        d="M-26 -78 H26 L20 0 H-20Z"
        fill={palette.surface}
        opacity={0.55}
        stroke={palette.text}
        strokeOpacity={0.18}
        strokeWidth={2}
      />
      <Path d="M-23 -58 H23 L20 0 H-20Z" fill={illustration.chai} />
      <Path d="M-23 -58 H23 L22.4 -50 H-22.4Z" fill={illustration.chaiFoam} />
      <Path
        d="M-14 -70 L-11 -8"
        stroke={colors.surface.light}
        strokeOpacity={0.45}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Path
        d="M-22 -26 H22"
        stroke={palette.text}
        strokeOpacity={0.12}
        strokeWidth={2}
      />
    </G>
  )
}

export const STEAM_DURATION_MS = 2600

export const STEAM_WISPS = [
  { x: 98, delay: 0 },
  { x: 170, delay: STEAM_DURATION_MS / 4 },
  { x: 110, delay: STEAM_DURATION_MS / 2 },
  { x: 182, delay: (STEAM_DURATION_MS * 3) / 4 },
] as const

const WISP = { width: 28, height: 68, top: 76 }

function SteamWisp({
  x,
  delay,
  frame,
  palette,
}: {
  x: number
  delay: number
  frame: ArtFrame
  palette: IllustrationColors
}) {
  const rise = useLoop({ duration: STEAM_DURATION_MS, delay, rest: 0.3 })
  const { scale, offsetX, offsetY } = frame

  return (
    <Animated.View
      testID="steam-wisp"
      style={{
        position: "absolute",
        left: offsetX + (x - WISP.width / 2) * scale,
        top: offsetY + WISP.top * scale,
        width: WISP.width * scale,
        height: WISP.height * scale,
        opacity: rise.interpolate({
          inputRange: [0, 0.3, 1],
          outputRange: [0, 1, 0],
        }),
        transform: [
          {
            translateY: rise.interpolate({
              inputRange: [0, 1],
              outputRange: [10 * scale, -16 * scale],
            }),
          },
        ],
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${WISP.width} ${WISP.height}`}
      >
        <Path
          d="M14 64 q-10 -14 0 -28 q10 -14 0 -28"
          stroke={palette.text}
          strokeOpacity={0.22}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  )
}

function Biscuit({ x }: { x: number }) {
  return (
    <G>
      <Circle
        cx={x}
        cy={244}
        r={13}
        fill={illustration.biscuit}
        stroke={illustration.biscuitEdge}
        strokeWidth={2}
      />
      <Circle cx={x - 4} cy={240} r={1.6} fill={illustration.biscuitEdge} />
      <Circle cx={x + 3} cy={247} r={1.6} fill={illustration.biscuitEdge} />
    </G>
  )
}

export function ChaiIllustration({
  testID = "illustration-chai",
}: IllustrationProps) {
  const palette = useIllustrationColors()
  const [frame, onLayout] = useArtFrame()

  return (
    <IllustrationRoot testID={testID} onLayout={onLayout}>
      <Art>
        <Circle
          cx={140}
          cy={230}
          r={120}
          fill={palette.surface}
          opacity={0.45}
        />
        <Ellipse
          cx={140}
          cy={250}
          rx={118}
          ry={20}
          fill={palette.leave}
          opacity={0.18}
        />
        <Ellipse
          cx={140}
          cy={244}
          rx={92}
          ry={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={2}
        />
        <Glass x={112} rotate={-10} palette={palette} />
        <Glass x={168} rotate={10} palette={palette} />
        <G stroke={palette.leave} strokeWidth={3} strokeLinecap="round">
          <Path d="M140 118 V100" />
          <Path d="M124 124 L114 112" />
          <Path d="M156 124 L166 112" />
        </G>
        <Circle cx={140} cy={86} r={9} fill={palette.dot} />
        <Biscuit x={58} />
        <Biscuit x={222} />
        <Sparkle x={48} y={70} scale={0.8} color={palette.kudos} />
        <Sparkle x={236} y={92} scale={0.6} color={palette.attendance} />
      </Art>
      {frame &&
        STEAM_WISPS.map((wisp) => (
          <SteamWisp key={wisp.x} {...wisp} frame={frame} palette={palette} />
        ))}
      <Sticker
        label="4:00 PM"
        left="6%"
        top="8%"
        rotate={-4}
        index={1}
        dot="accent-orange"
        palette={palette}
      />
      <Sticker
        label="Two cutting, please"
        left="44%"
        top="6%"
        rotate={4}
        index={2}
        dot="brand"
        palette={palette}
      />
    </IllustrationRoot>
  )
}
