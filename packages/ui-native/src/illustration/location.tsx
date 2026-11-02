import { colors } from "@krew/ui-shared/tokens"
import { useColorScheme, View } from "react-native"
import Svg, { Circle, G, Path } from "react-native-svg"

export interface LocationIllustrationProps {
  testID?: string
  className?: string
}

export function LocationIllustration({
  testID = "illustration-location",
  className,
}: LocationIllustrationProps) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"

  const palette = {
    backdrop: colors.border[scheme],
    mapPanel: colors.surface[scheme],
    mapFold: colors.bg[scheme],
    outline: colors.text[scheme],
    route: colors["text-muted"][scheme],
    pin: colors.brand[scheme],
    pinCore: colors.surface[scheme],
    badgeBg: colors.surface[scheme],
    badge: colors["status-pending"][scheme],
  }

  return (
    <View
      testID={testID}
      className={className}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: "100%", aspectRatio: 240 / 180 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 240 180" fill="none">
        <Path
          d="M44 96 C40 54 72 28 120 26 C172 24 208 50 212 94 C215 138 180 164 124 162 C72 160 48 132 44 96 Z"
          fill={palette.backdrop}
        />

        <G strokeLinejoin="round">
          <Path
            d="M58 62 L94 50 L94 136 L58 148 Z"
            fill={palette.mapPanel}
            stroke={palette.outline}
            strokeWidth={3}
          />
          <Path
            d="M94 50 L146 62 L146 148 L94 136 Z"
            fill={palette.mapFold}
            stroke={palette.outline}
            strokeWidth={3}
          />
          <Path
            d="M146 62 L182 50 L182 136 L146 148 Z"
            fill={palette.mapPanel}
            stroke={palette.outline}
            strokeWidth={3}
          />
        </G>

        <Path
          d="M70 128 C84 116 96 122 108 112 C118 104 112 92 122 86"
          stroke={palette.route}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="2 7"
        />

        <Path
          d="M120 30 C104 30 92 42 92 57 C92 76 120 100 120 100 C120 100 148 76 148 57 C148 42 136 30 120 30 Z"
          fill={palette.pin}
          stroke={palette.outline}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Circle cx={120} cy={57} r={10} fill={palette.pinCore} />

        <G>
          <Circle
            cx={150}
            cy={36}
            r={13}
            fill={palette.badgeBg}
            stroke={palette.badge}
            strokeWidth={2.8}
          />
          <Path
            d="M150 29.5 V37"
            stroke={palette.badge}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <Circle cx={150} cy={42} r={1.5} fill={palette.badge} />
        </G>
      </Svg>
    </View>
  )
}
