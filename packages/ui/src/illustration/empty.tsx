import { KUDOS_HEART } from "@krew/ui-shared/state-illustration"

import {
  Mark,
  Moving,
  ROLE,
  SparkleShape,
  StateArt,
  type StateIllustrationProps,
} from "./kit"

export function KudosHeartIllustration({ className }: StateIllustrationProps) {
  const scene = KUDOS_HEART
  const { heart } = scene

  return (
    <StateArt className={className}>
      <Mark mark={scene.mark} />
      <Moving name="krew-kudos-beat" loop={scene.beat} box={scene.heartBox}>
        <path
          d={heart.d}
          transform={`translate(${heart.x} ${heart.y}) scale(${heart.scale})`}
          style={{ fill: ROLE.kudos }}
        />
      </Moving>
      {scene.sparkles.map((sparkle, i) => (
        <SparkleShape
          key={`${sparkle.x}-${sparkle.y}`}
          name={`krew-kudos-sparkle-${i}`}
          sparkle={sparkle}
        />
      ))}
    </StateArt>
  )
}
