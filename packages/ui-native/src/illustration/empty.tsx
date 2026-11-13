import { KUDOS_HEART } from "@krew/ui-shared/state-illustration"
import { Path } from "react-native-svg"

import { useIllustrationColors } from "./kit"
import {
  Mark,
  Moving,
  SparkleShape,
  StateArt,
  type StateIllustrationProps,
  Still,
} from "./state-kit"

export function KudosHeartIllustration({
  testID = "illustration-kudos-heart",
  className,
}: StateIllustrationProps) {
  const palette = useIllustrationColors()
  const scene = KUDOS_HEART
  const { heart } = scene

  return (
    <StateArt testID={testID} className={className}>
      <Still>
        <Mark mark={scene.mark} />
      </Still>
      <Moving loop={scene.beat} box={scene.heartBox}>
        <Path
          d={heart.d}
          transform={`translate(${heart.x} ${heart.y}) scale(${heart.scale})`}
          fill={palette.kudos}
        />
      </Moving>
      {scene.sparkles.map((sparkle) => (
        <SparkleShape
          key={`${sparkle.x}-${sparkle.y}`}
          sparkle={sparkle}
          palette={palette}
        />
      ))}
    </StateArt>
  )
}
