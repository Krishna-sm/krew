import { Image } from "@krew/ui-native/components/image"
import { Typography } from "@krew/ui-native/components/typography"
import { useReducedMotion } from "@krew/ui-native/hooks/use-reduced-motion"
import * as React from "react"
import { Animated, Platform, View } from "react-native"
import { BRAND } from "../../../lib/brand"
import { useSplashTimer } from "../hooks/use-splash-timer"
import type { SplashScreenProps } from "../types"

const ICON_SIZE = 96

export function SplashScreen({ onFinish, durationMs }: SplashScreenProps) {
  useSplashTimer({ onFinish, durationMs })
  const reducedMotion = useReducedMotion()
  const entrance = React.useState(() => new Animated.Value(0))[0]

  React.useEffect(() => {
    if (reducedMotion) {
      entrance.setValue(1)
      return
    }
    const animation = Animated.spring(entrance, {
      toValue: 1,
      damping: 12,
      stiffness: 180,
      mass: 0.8,
      useNativeDriver: Platform.OS !== "web",
    })
    animation.start()
    return () => animation.stop()
  }, [entrance, reducedMotion])

  return (
    <View
      testID="splash-screen"
      className="flex-1 items-center justify-center gap-5 bg-bg"
      accessible
      accessibilityLabel={BRAND.name}
    >
      <Animated.View
        style={{
          opacity: entrance.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
            extrapolate: "clamp",
          }),
          transform: [
            {
              scale: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              }),
            },
          ],
        }}
      >
        <Image
          src={BRAND.splashIcon}
          alt=""
          width={ICON_SIZE}
          height={ICON_SIZE}
          priority
          placeholder={null}
        />
      </Animated.View>
      <View className="flex-row items-end">
        <Typography variant="display-28" color="text">
          {BRAND.name.toLowerCase()}
        </Typography>
        <View className="mb-2 ml-0.5 h-2 w-2 rounded-full bg-brand" />
      </View>
    </View>
  )
}
