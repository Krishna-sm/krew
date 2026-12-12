import {
  ART_BOX,
  circleBox,
  type ConnectionStatus,
  RADAR,
  SIGNAL_HUNT,
  UNPLUGGED_DOT,
} from "@krew/ui-shared/state-illustration"
import { Circle, Path } from "react-native-svg"

import { useTheme } from "../theme"
import { useIllustrationColors } from "./kit"
import {
  AbsentDot,
  Dot,
  Mark,
  Moving,
  Socket,
  StateArt,
  type StateIllustrationProps,
  Still,
  Travel,
} from "./state-kit"

export interface ConnectionIllustrationProps extends StateIllustrationProps {
  status?: ConnectionStatus
}

export function SignalHuntIllustration({
  status = "offline",
  testID = "illustration-signal-hunt",
  className,
}: ConnectionIllustrationProps) {
  const { krewMark } = useTheme()
  const palette = useIllustrationColors()
  const scene = SIGNAL_HUNT
  const online = status === "online"
  const signal = online ? palette.brand : palette.muted

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        <Mark mark={scene.mark} />
        <Dot circle={scene.base} fill={signal} />
        {online && <Dot circle={scene.dot} fill={krewMark.dot} />}
        {online &&
          scene.arcs.map((arc) => (
            <Path
              key={arc.d}
              d={arc.d}
              fill="none"
              stroke={signal}
              strokeWidth={scene.arcStrokeWidth}
              strokeLinecap="round"
            />
          ))}
      </Still>
      {!online && (
        <Moving loop={scene.dim} box={circleBox(scene.dot)}>
          <AbsentDot circle={scene.dot} />
        </Moving>
      )}
      {!online &&
        scene.arcs.map((arc) => (
          <Moving
            key={arc.d}
            loop={
              status === "reconnecting"
                ? { ...arc.loop, durationMs: scene.reconnectingDurationMs }
                : arc.loop
            }
            box={ART_BOX}
          >
            <Path
              d={arc.d}
              fill="none"
              stroke={signal}
              strokeWidth={scene.arcStrokeWidth}
              strokeLinecap="round"
            />
          </Moving>
        ))}
    </StateArt>
  )
}

export function UnpluggedDotIllustration({
  status = "offline",
  testID = "illustration-unplugged-dot",
  className,
}: ConnectionIllustrationProps) {
  const { krewMark } = useTheme()
  const palette = useIllustrationColors()
  const scene = UNPLUGGED_DOT
  const online = status === "online"
  const loose = <Dot circle={scene.looseDot} fill={krewMark.dot} />

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        <Mark mark={scene.mark} />
        {!online && <Socket circle={scene.socket} />}
        {!online &&
          scene.tethers.map((d) => (
            <Path
              key={d}
              d={d}
              fill="none"
              stroke={palette.muted}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={scene.tetherDash}
            />
          ))}
      </Still>
      {online ? (
        <Travel box={scene.looseBox} to={scene.reconnect}>
          {loose}
        </Travel>
      ) : (
        <Moving loop={scene.bob} box={scene.looseBox}>
          {loose}
        </Moving>
      )}
    </StateArt>
  )
}

export function RadarIllustration({
  status = "offline",
  testID = "illustration-radar",
  className,
}: ConnectionIllustrationProps) {
  const { krewMark } = useTheme()
  const palette = useIllustrationColors()
  const scene = RADAR
  const online = status === "online"

  return (
    <StateArt testID={testID} className={className}>
      {scene.rings.map((loop) => (
        <Moving key={loop.delayMs} loop={loop} box={scene.ringBox}>
          <Circle
            cx={scene.ring.cx}
            cy={scene.ring.cy}
            r={scene.ring.r}
            fill="none"
            stroke={online ? palette.brand : palette.muted}
            strokeWidth={1.5}
          />
        </Moving>
      ))}
      <Still>
        <Mark mark={scene.mark} />
        {online ? (
          <Dot circle={scene.dot} fill={krewMark.dot} />
        ) : (
          <AbsentDot circle={scene.dot} />
        )}
      </Still>
    </StateArt>
  )
}
