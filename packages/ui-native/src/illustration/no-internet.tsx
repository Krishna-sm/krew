import type { ConnectionStatus } from "@krew/ui-shared/state-illustration"
import { colors } from "@krew/ui-shared/tokens"
import { useColorScheme, View } from "react-native"
import Svg, { Circle, G, Path, Rect } from "react-native-svg"

export interface NoInternetIllustrationProps {
  status?: ConnectionStatus
  testID?: string
  className?: string
  width?: number | string
  height?: number | string
}

export function NoInternetIllustration({
  status = "offline",
  testID = "illustration-no-internet",
  className,
  width = "100%",
  height,
}: NoInternetIllustrationProps) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"

  const palette = {
    backdrop: colors.border[scheme],
    phoneBorder: colors.text[scheme],
    phoneScreen: colors.surface[scheme],
    camera: colors["text-muted"][scheme],
    offlineRed: colors["status-rejected"][scheme],
    reconnectingAmber: colors["status-pending"][scheme],
    onlineGreen: colors["status-approved"][scheme],
    badgeBg: colors.surface[scheme],
  }

  const isOnline = status === "online"
  const isReconnecting = status === "reconnecting"

  const signalColor = isOnline
    ? palette.onlineGreen
    : isReconnecting
      ? palette.reconnectingAmber
      : palette.offlineRed

  return (
    <View
      testID={testID}
      className={className}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: "100%", aspectRatio: 240 / 180 }}
    >
      <Svg
        width={width}
        height={height ?? "100%"}
        viewBox="0 0 240 180"
        fill="none"
      >
        <Path
          d="M44 96 C40 54 72 28 120 26 C172 24 208 50 212 94 C215 138 180 164 124 162 C72 160 48 132 44 96 Z"
          fill={palette.backdrop}
        />

        <Rect
          x={76}
          y={22}
          width={88}
          height={136}
          rx={16}
          fill={palette.phoneScreen}
          stroke={palette.phoneBorder}
          strokeWidth={3.5}
        />

        <Circle cx={120} cy={32} r={2.5} fill={palette.camera} />

        <Path
          d="M112 26 H128"
          stroke={palette.camera}
          strokeWidth={1.5}
          strokeLinecap="round"
        />

        <G>
          <Path
            d="M92 88 A 30 30 0 0 1 138 88"
            stroke={signalColor}
            strokeWidth={4.5}
            strokeLinecap="round"
          />

          <Path
            d="M99 96 A 20 20 0 0 1 131 96"
            stroke={signalColor}
            strokeWidth={4.5}
            strokeLinecap="round"
          />

          <Path
            d="M106 104 A 10 10 0 0 1 124 104"
            stroke={signalColor}
            strokeWidth={4.5}
            strokeLinecap="round"
          />

          <Circle cx={115} cy={113} r={3.5} fill={signalColor} />
        </G>

        {isOnline ? (
          <G>
            <Circle
              cx={142}
              cy={80}
              r={13}
              fill={palette.badgeBg}
              stroke={palette.onlineGreen}
              strokeWidth={2.8}
            />
            <Path
              d="M137 80 L141 84 L148 76"
              stroke={palette.onlineGreen}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        ) : (
          <G>
            <Circle
              cx={142}
              cy={80}
              r={13}
              fill={palette.badgeBg}
              stroke={signalColor}
              strokeWidth={2.8}
            />
            <Path
              d="M142 73.5 V81"
              stroke={signalColor}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <Circle cx={142} cy={86} r={1.5} fill={signalColor} />
          </G>
        )}
      </Svg>
    </View>
  )
}
