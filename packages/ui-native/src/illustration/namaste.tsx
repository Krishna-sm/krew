import { illustration } from "@krew/tokens"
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

export const NAMASTE_GREETINGS = [
  { label: "Namaste 🙏", left: "6%", top: "8%", rotate: -5 },
  { label: "Vanakkam", left: "60%", top: "6%", rotate: 4 },
  { label: "Kem cho", left: "4%", top: "30%", rotate: 3 },
  { label: "Sat Sri Akal", left: "56%", top: "30%", rotate: -4 },
  { label: "Hello 👋", left: "66%", top: "52%", rotate: 5 },
] as const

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
