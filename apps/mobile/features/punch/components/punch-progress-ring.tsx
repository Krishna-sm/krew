import { Typography } from "@krew/ui-native/components/typography"
import { colors } from "@krew/ui-shared/tokens"
import { StyleSheet, useColorScheme, View } from "react-native"
import Svg, { Circle } from "react-native-svg"

export interface PunchProgressRingProps {
  progress: number
  label: string
  size?: number
  strokeWidth?: number
  testID?: string
}

export function PunchProgressRing({
  progress,
  label,
  size = 92,
  strokeWidth = 7,
  testID = "punch-progress-ring",
}: PunchProgressRingProps) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === "dark"

  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clampedProgress = Math.min(Math.max(progress, 0), 1)
  const strokeDashoffset = circumference * (1 - clampedProgress)

  const trackColor = isDark ? colors.border.dark : colors.border.light
  const progressColor = isDark
    ? colors["brand-strong"].dark
    : colors["brand-strong"].light

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clampedProgress * 100),
        text: label,
      }}
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={StyleSheet.absoluteFill}
      >
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={2.5}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="butt"
          fill="none"
          originX={center}
          originY={center}
          rotation={135}
        />
      </Svg>

      <Typography
        variant="heading-20"
        color="text"
        className="font-semibold text-center"
        testID={`${testID}-label`}
      >
        {label}
      </Typography>
    </View>
  )
}
