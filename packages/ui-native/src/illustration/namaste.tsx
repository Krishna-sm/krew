import { illustration } from "@krew/ui-shared/tokens"
import { Circle } from "react-native-svg"
import {
  Art,
  IllustrationRoot,
  Person,
  Sparkle,
  Sticker,
  useIllustrationColors,
  type IllustrationProps,
} from "./kit"

import { NAMASTE_GREETINGS } from "../internal/illustration"

export function NamasteIllustration({
  testID = "illustration-namaste",
}: IllustrationProps) {
  const palette = useIllustrationColors()

  return (
    <IllustrationRoot testID={testID}>
      <Art>
        <Circle
          cx={140}
          cy={250}
          r={120}
          fill={palette.surface}
          opacity={0.55}
        />
        <Circle cx={140} cy={250} r={82} fill={palette.brand} opacity={0.12} />
        <Sparkle x={46} y={150} color={palette.leave} />
        <Sparkle x={236} y={120} scale={0.8} color={palette.kudos} />
        <Sparkle x={222} y={214} scale={0.6} color={palette.attendance} />
        <Person
          x={140}
          y={340}
          scale={1.35}
          skin={illustration.skin[1]}
          hair={illustration.hair[0]}
          hairStyle="long"
          shirt={palette.brandStrong}
          pose="namaste"
          palette={palette}
        />
      </Art>
      {NAMASTE_GREETINGS.map((greeting, i) => (
        <Sticker
          key={greeting.label}
          {...greeting}
          index={i + 1}
          palette={palette}
        />
      ))}
    </IllustrationRoot>
  )
}
