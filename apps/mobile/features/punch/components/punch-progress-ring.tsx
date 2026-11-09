import { Typography } from "@krew/ui-native/components/typography"
import { colors } from "@krew/ui-shared/tokens"
import { StyleSheet, useColorScheme, View } from "react-native"
import Svg, { Circle } from "react-native-svg"

export interface PunchProgressRingProps {
  /**
   * Progress value between 0 and 1.
   */
  progress: number
  /**
   * Center label text, e.g. "6 Hrs".
   */
  label: string
  /**
   * Outer diameter of the ring in dp. Defaults to 92.
   */
  size?: number
  /**
   * Width of the circular stroke in dp. Defaults to 7.
   */
  strokeWidth?: number
  /**
   * Test identifier for accessibility and automated tests.
   */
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

  // Tokens: border token for background track, brand-strong token for active progress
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
        {/* Background track circle: thin token border guide line matching reference */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={2.5}
          fill="none"
        />
        {/* Active progress arc: thick brand-strong arc with flat butt ends matching reference */}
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
