import {
  ART_BOX,
  FALLEN_DOT,
  FOUR_OH_FOUR,
  WANDERING_PERIOD,
} from "@krew/ui-shared/state-illustration"
import { krewMark } from "@krew/ui-shared/tokens"
import {
  DigitFour,
  Dot,
  Mark,
  Moving,
  ROLE,
  Socket,
  SparkleShape,
  StateArt,
  type StateIllustrationProps,
  Wordmark,
} from "./kit"

export function FourOhFourIllustration({ className }: StateIllustrationProps) {
  const scene = FOUR_OH_FOUR

  return (
    <StateArt className={className}>
      {scene.digits.map((digit) => (
        <DigitFour
          key={digit.x}
          x={digit.x}
          y={digit.y}
          scale={scene.digitScale}
        />
      ))}
      <Mark mark={scene.mark} />
      <Moving name="krew-404-look" loop={scene.look} box={scene.dotBox}>
        <Dot circle={scene.dot} fill={krewMark.dot} />
      </Moving>
    </StateArt>
  )
}

export function FallenDotIllustration({ className }: StateIllustrationProps) {
  const scene = FALLEN_DOT
  const { tilt, floor, shadow } = scene
  const tilted = `rotate(${tilt.angle} ${tilt.cx} ${tilt.cy})`

  return (
    <StateArt className={className}>
      <g transform={tilted}>
        <Mark mark={scene.mark} />
      </g>
      <Moving name="krew-fallen-blink" loop={scene.blink} box={ART_BOX}>
        <g transform={tilted}>
          <Socket circle={scene.socket} />
        </g>
      </Moving>
      <line
        {...floor}
        strokeWidth={2}
        strokeLinecap="round"
        style={{ stroke: ROLE.border }}
      />
      <Moving name="krew-fallen-roll" loop={scene.roll} box={scene.rollBox}>
        <ellipse {...shadow} style={{ fill: ROLE.text, opacity: 0.12 }} />
        <Dot circle={scene.dot} fill={ROLE.brand} />
      </Moving>
    </StateArt>
  )
}

export function WanderingPeriodIllustration({
  className,
}: StateIllustrationProps) {
  const scene = WANDERING_PERIOD

  return (
    <StateArt className={className}>
      <Wordmark wordmark={scene.wordmark} />
      <Socket circle={scene.socket} />
      <path
        d={scene.trail}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={scene.trailDash}
        style={{ stroke: ROLE.muted, opacity: 0.7 }}
      />
      <SparkleShape name="krew-wander-sparkle" sparkle={scene.sparkle} />
      <Moving name="krew-wander" loop={scene.wander} box={scene.dotBox}>
        <Dot circle={scene.dot} fill={ROLE.brand} />
      </Moving>
    </StateArt>
  )
}
