import { colors } from "@krew/tokens"
import * as React from "react"
import {
  AccessibilityInfo,
  Animated,
  type DimensionValue,
  Easing,
  Platform,
  type StyleProp,
  StyleSheet,
  useColorScheme,
  type ViewStyle,
} from "react-native"
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg"

export type SkeletonVariant = "text" | "circular" | "rectangular"

export interface SkeletonProps {
  variant?: SkeletonVariant
  width?: DimensionValue
  height?: DimensionValue
  radius?: "card" | "button" | "chip" | "none"
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
}

export const SKELETON_VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: "rounded h-4 w-full",
  circular: "rounded-full w-10 h-10",
  rectangular: "rounded-card w-full h-[120px]",
}

export const SKELETON_RADIUS_CLASSES: Record<
  "card" | "button" | "chip" | "none",
  string
> = {
  card: "rounded-card",
  button: "rounded-button",
  chip: "rounded-chip",
  none: "rounded-none",
}

export function Skeleton({
  variant = "text",
  width,
  height,
  radius,
  className,
  style,
  testID = "skeleton",
  ...props
}: SkeletonProps) {
  const isDark = useColorScheme() === "dark"
  const baseColor = isDark ? colors.surface.dark : colors.border.light
  const highlightColor = isDark ? colors.border.dark : colors.surface.light

  const anim = React.useRef(new Animated.Value(0)).current
  const [reducedMotion, setReducedMotion] = React.useState(false)

  React.useEffect(() => {
    let mounted = true
    AccessibilityInfo.isReduceMotionEnabled?.().then((enabled) => {
      if (mounted) setReducedMotion(enabled)
    })
    const sub = AccessibilityInfo.addEventListener?.(
      "reduceMotionChanged",
      (enabled: boolean) => {
        if (mounted) setReducedMotion(enabled)
      }
    )
    return () => {
      mounted = false
      sub?.remove?.()
    }
  }, [])

  React.useEffect(() => {
    if (reducedMotion) {
      anim.setValue(0)
      return
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    )

    loop.start()

    return () => {
      loop.stop()
    }
  }, [anim, reducedMotion])

  const defaultWidth = typeof width === "number" ? width : 250
  const [layoutWidth, setLayoutWidth] = React.useState<number>(defaultWidth)
  const span = Math.max(layoutWidth, 150)

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-span, span],
  })

  const combinedClassName = [
    "overflow-hidden select-none relative",
    SKELETON_VARIANT_CLASSES[variant],
    radius && SKELETON_RADIUS_CLASSES[radius],
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <Animated.View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      onLayout={(e) => {
        const measured = e.nativeEvent?.layout?.width
        if (measured && measured !== layoutWidth) {
          setLayoutWidth(measured)
        }
      }}
      className={combinedClassName}
      style={[
        {
          backgroundColor: baseColor,
          ...(width !== undefined && { width }),
          ...(height !== undefined && { height }),
        },
        style,
      ]}
      {...props}
    >
      {!reducedMotion && (
        <Animated.View
          testID="skeleton-shine"
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              width: "100%",
              height: "100%",
              transform: [{ translateX }],
            },
          ]}
        >
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="krew-shine" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor={highlightColor} stopOpacity={0} />
                <Stop
                  offset="50%"
                  stopColor={highlightColor}
                  stopOpacity={isDark ? 0.6 : 0.9}
                />
                <Stop
                  offset="100%"
                  stopColor={highlightColor}
                  stopOpacity={0}
                />
              </LinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#krew-shine)"
            />
          </Svg>
        </Animated.View>
      )}
    </Animated.View>
  )
}
