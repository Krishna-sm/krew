import { illustration } from "@krew/ui-shared/tokens"
import { Animated } from "react-native"
import Svg, { Circle, ClipPath, Defs, G } from "react-native-svg"

import {
  type ArtFrame,
  CREW_RING_MEMBERS,
  type IllustrationColors,
  ORBIT_DURATION_MS,
  ORBIT_SIZE,
  orbitPosition,
  RING,
} from "../internal/illustration"
import {
  Art,
  type IllustrationProps,
  IllustrationRoot,
  KrewMark,
  Person,
  useArtFrame,
  useIllustrationColors,
  useLoop,
} from "./kit"

function Member({
  member,
  index,
  palette,
}: {
  member: (typeof CREW_RING_MEMBERS)[number]
  index: number
  palette: IllustrationColors
}) {
  const clipId = `crew-ring-clip-${index}`
  const r = RING.avatar
  return (
    <Svg width="100%" height="100%" viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <Defs>
        <ClipPath id={clipId}>
          <Circle r={r - 2} />
        </ClipPath>
      </Defs>
      <Circle r={r - 2} fill={palette.surface} />
      <G clipPath={`url(#${clipId})`}>
        <G transform="translate(0 44) scale(0.42)">
          <Person
            x={0}
            y={0}
            skin={illustration.skin[member.skin]}
            hair={illustration.hair[member.hair]}
            hairStyle={member.hairStyle}
            shirt={palette[member.shirt]}
            pose="none"
            palette={palette}
          />
        </G>
      </G>
      <Circle r={r - 2} fill="none" stroke={palette.surface} strokeWidth={4} />
    </Svg>
  )
}

function Orbit({
  frame,
  palette,
}: {
  frame: ArtFrame
  palette: IllustrationColors
}) {
  const spin = useLoop({ duration: ORBIT_DURATION_MS, rest: 0 })
  const { scale, offsetX, offsetY } = frame
  const size = ORBIT_SIZE * scale
  const avatar = RING.avatar * 2 * scale
  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  })
  const counterRotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-360deg"],
  })

  return (
    <Animated.View
      testID="crew-ring-orbit"
      style={{
        position: "absolute",
        left: offsetX + (RING.cx - ORBIT_SIZE / 2) * scale,
        top: offsetY + (RING.cy - ORBIT_SIZE / 2) * scale,
        width: size,
        height: size,
        transform: [{ rotate }],
      }}
    >
      {CREW_RING_MEMBERS.map((member, i) => {
        const { x, y } = orbitPosition(i, CREW_RING_MEMBERS.length)
        return (
          <Animated.View
            key={`${member.hairStyle}-${member.shirt}-${i}`}
            style={{
              position: "absolute",
              left: x * scale - avatar / 2,
              top: y * scale - avatar / 2,
              width: avatar,
              height: avatar,
              transform: [{ rotate: counterRotate }],
            }}
          >
            <Member member={member} index={i} palette={palette} />
          </Animated.View>
        )
      })}
    </Animated.View>
  )
}

export function CrewRingIllustration({
  testID = "illustration-crew-ring",
}: IllustrationProps) {
  const palette = useIllustrationColors()
  const [frame, onLayout] = useArtFrame()

  return (
    <IllustrationRoot testID={testID} onLayout={onLayout}>
      <Art>
        <Circle
          cx={RING.cx}
          cy={RING.cy}
          r={RING.radius}
          fill="none"
          stroke={palette.text}
          strokeOpacity={0.14}
          strokeWidth={2}
          strokeDasharray="4 8"
        />
        <Circle
          cx={RING.cx}
          cy={RING.cy}
          r={62}
          fill={palette.surface}
          opacity={0.7}
        />
        <KrewMark x={RING.cx - 36} y={RING.cy - 36} size={72} />
      </Art>
      {frame && <Orbit frame={frame} palette={palette} />}
    </IllustrationRoot>
  )
}
