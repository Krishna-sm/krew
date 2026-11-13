import { View } from "react-native"
import Svg, { Path } from "react-native-svg"

import { Typography } from "../components/typography"
import { floatingShadow } from "../internal/illustration"
import {
  Art,
  IllustrationRoot,
  KrewMark,
  Pop,
  Sparkle,
  useIllustrationColors,
  type IllustrationProps,
} from "./kit"

export interface PostcardIllustrationProps extends IllustrationProps {
  message?: string
  signature?: string
}

export function PostcardIllustration({
  testID = "illustration-postcard",
  message = "Hey you, welcome to Krew! We’re really glad you’re here.",
  signature = "— Priya, Vikram & the team",
}: PostcardIllustrationProps) {
  const palette = useIllustrationColors()

  return (
    <IllustrationRoot testID={testID}>
      <Art>
        <Sparkle x={30} y={30} scale={0.8} color={palette.leave} />
        <Sparkle x={252} y={300} scale={0.7} color={palette.kudos} />
        <Path
          d="M236 36 q6 -10 12 0 q6 -10 12 0 q0 10 -12 18 q-12 -8 -12 -18Z"
          fill={palette.kudos}
          opacity={0.8}
        />
      </Art>
      <Pop
        index={0}
        style={{
          position: "absolute",
          left: "7%",
          right: "7%",
          top: "12%",
          bottom: "14%",
        }}
      >
        <View
          testID="postcard"
          className="flex-1 flex-row gap-2.5 rounded-button border border-border bg-surface p-3.5"
          style={[
            floatingShadow(palette.scheme),
            { transform: [{ rotate: "-4deg" }] },
          ]}
        >
          <View className="flex-1 gap-2.5">
            <Typography variant="subhead-16" color="text">
              {message}
            </Typography>
            <Typography variant="body-14-medium" color="brand-text">
              {signature}
            </Typography>
          </View>
          <View className="w-16 items-center gap-2.5">
            <View className="border-2 border-dashed border-border p-1">
              <Svg width={48} height={48} viewBox="0 0 48 48">
                <KrewMark x={0} y={0} size={48} />
              </Svg>
            </View>
            <View
              className="h-14 w-14 items-center justify-center rounded-full border border-text-muted opacity-60"
              style={{ transform: [{ rotate: "12deg" }] }}
            >
              <Typography
                variant="caption-12-medium"
                color="text-muted"
                style={{ fontSize: 8, lineHeight: 10, textAlign: "center" }}
              >
                {"KREW\nHELLO"}
              </Typography>
            </View>
            <View className="mt-auto w-full gap-3">
              <View className="h-px bg-border" />
              <View className="h-px bg-border" />
              <View className="h-px bg-border" />
            </View>
          </View>
        </View>
      </Pop>
    </IllustrationRoot>
  )
}
