import {
  ART_BOX,
  FALLEN_DOT,
  FOUR_OH_FOUR,
  WANDERING_PERIOD,
} from "@krew/ui-shared/state-illustration"
import { Ellipse, G, Line, Path } from "react-native-svg"

import { useTheme } from "../theme"
import { useIllustrationColors } from "./kit"
import {
  DigitFour,
  Dot,
  Mark,
  Moving,
  Socket,
  SparkleShape,
  StateArt,
  type StateIllustrationProps,
  Still,
  Wordmark,
} from "./state-kit"

export function FourOhFourIllustration({
  testID = "illustration-four-oh-four",
  className,
}: StateIllustrationProps) {
  const { krewMark } = useTheme()
  const palette = useIllustrationColors()
  const scene = FOUR_OH_FOUR

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        {scene.digits.map((digit) => (
          <DigitFour
            key={digit.x}
            x={digit.x}
            y={digit.y}
            scale={scene.digitScale}
            color={palette.text}
          />
        ))}
        <Mark mark={scene.mark} />
      </Still>
      <Moving loop={scene.look} box={scene.dotBox}>
        <Dot circle={scene.dot} fill={krewMark.dot} />
      </Moving>
    </StateArt>
  )
}

export function FallenDotIllustration({
  testID = "illustration-fallen-dot",
  className,
}: StateIllustrationProps) {
  const palette = useIllustrationColors()
  const scene = FALLEN_DOT
  const { tilt, floor, shadow } = scene
  const tilted = `rotate(${tilt.angle} ${tilt.cx} ${tilt.cy})`

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        <G transform={tilted}>
          <Mark mark={scene.mark} />
        </G>
        <Line
          {...floor}
          stroke={palette.border}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Still>
      <Moving loop={scene.blink} box={ART_BOX}>
        <G transform={tilted}>
          <Socket circle={scene.socket} />
        </G>
      </Moving>
      <Moving loop={scene.roll} box={scene.rollBox}>
        <Ellipse {...shadow} fill={palette.text} opacity={0.12} />
        <Dot circle={scene.dot} fill={palette.brand} />
      </Moving>
    </StateArt>
  )
}

export function WanderingPeriodIllustration({
  testID = "illustration-wandering-period",
  className,
}: StateIllustrationProps) {
  const palette = useIllustrationColors()
  const scene = WANDERING_PERIOD

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        <Wordmark wordmark={scene.wordmark} color={palette.text} />
        <Socket circle={scene.socket} />
        <Path
          d={scene.trail}
          fill="none"
          stroke={palette.muted}
          strokeOpacity={0.7}
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={scene.trailDash}
        />
      </Still>
      <SparkleShape sparkle={scene.sparkle} palette={palette} />
      <Moving loop={scene.wander} box={scene.dotBox}>
        <Dot circle={scene.dot} fill={palette.brand} />
      </Moving>
    </StateArt>
  )
}
