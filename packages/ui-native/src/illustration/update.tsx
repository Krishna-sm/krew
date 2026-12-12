import {
  circleBox,
  FORCED_UPDATE,
  markDot,
  RING_FILL,
  ringFillDashOffset,
} from "@krew/ui-shared/state-illustration"
import { Circle, G, Path, Rect } from "react-native-svg"

import { useTheme } from "../theme"
import { useIllustrationColors } from "./kit"
import {
  Dot,
  Mark,
  Moving,
  Popped,
  StateArt,
  type StateIllustrationProps,
  Still,
} from "./state-kit"

export interface RingFillIllustrationProps extends StateIllustrationProps {
  progress?: number
}

export function RingFillIllustration({
  progress,
  testID = "illustration-ring-fill",
  className,
}: RingFillIllustrationProps) {
  const { krewMark } = useTheme()
  const palette = useIllustrationColors()
  const scene = RING_FILL
  const { ring, check, circumference } = scene
  const turn = `rotate(-90 ${ring.cx} ${ring.cy})`
  const arc = {
    cx: ring.cx,
    cy: ring.cy,
    r: ring.r,
    fill: "none",
    stroke: palette.brand,
    strokeWidth: scene.strokeWidth,
    strokeLinecap: "round" as const,
    transform: turn,
  }

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        <Circle
          cx={ring.cx}
          cy={ring.cy}
          r={ring.r}
          fill="none"
          stroke={palette.border}
          strokeWidth={scene.strokeWidth}
        />
        {progress !== undefined && (
          <Circle
            {...arc}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={ringFillDashOffset(progress)}
          />
        )}
        <Mark mark={scene.mark} />
        <Dot circle={markDot(scene.mark)} fill={krewMark.dot} />
      </Still>
      {progress === undefined && (
        <Moving loop={scene.spin} box={scene.ringBox}>
          <Circle
            {...arc}
            strokeDasharray={`${circumference * scene.cometLength} ${circumference}`}
          />
        </Moving>
      )}
      {progress !== undefined && progress >= 1 && (
        <Popped box={circleBox(check)}>
          <Circle
            cx={check.cx}
            cy={check.cy}
            r={check.r}
            fill={palette.brandStrong}
          />
          <Path
            d={check.d}
            transform={`translate(${check.cx} ${check.cy})`}
            fill="none"
            stroke={palette.surface}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Popped>
      )}
    </StateArt>
  )
}

export function ForcedUpdateIllustration({
  testID = "illustration-forced-update",
  className,
}: StateIllustrationProps) {
  const { krewMark } = useTheme()
  const palette = useIllustrationColors()
  const scene = FORCED_UPDATE
  const { lock, dot } = scene

  return (
    <StateArt testID={testID} className={className}>
      <Moving loop={scene.attention} box={scene.attentionBox}>
        <Circle
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          fill="none"
          stroke={palette.pending}
          strokeWidth={dot.r * 0.3}
        />
      </Moving>
      <Still>
        <Mark mark={scene.mark} />
        <Dot circle={dot} fill={krewMark.dot} />
        <G transform={`translate(${lock.cx} ${lock.cy})`}>
          <Circle
            r={lock.r}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Rect {...lock.body} fill={palette.text} />
          <Path
            d={lock.shackle}
            fill="none"
            stroke={palette.text}
            strokeWidth={2}
          />
        </G>
      </Still>
    </StateArt>
  )
}
