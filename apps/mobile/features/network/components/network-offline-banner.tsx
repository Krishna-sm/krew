import { useT } from "@krew/locals/client"
import { HeaderBannerProvider } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { useTheme } from "@krew/ui-native/theme"
import * as React from "react"
import { type StyleProp, View, type ViewStyle } from "react-native"

import { useNetworkStatus } from "../hooks/use-network-status"

export interface NetworkOfflineBannerProps {
  testID?: string
  className?: string
  style?: StyleProp<ViewStyle>
  message?: string
}

export function NetworkOfflineBanner({
  testID = "network-offline-banner",
  className,
  style,
  message,
}: NetworkOfflineBannerProps) {
  const { t } = useT()
  const { theme } = useTheme()
  const displayMessage = message ?? t("common.status.offline")

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={style}
      className={`w-full flex-row items-center justify-center gap-1.5 bg-red-600 px-4 py-1.5 ${className ?? ""}`}
    >
      <Icon
        name="WarningCircle"
        size={14}
        color={theme.colors.surface.light}
        className="text-white"
        testID="network-offline-banner-icon"
      />
      <Typography
        variant="caption-12-medium"
        className="text-center text-white"
        testID="offline-banner"
      >
        {displayMessage}
      </Typography>
    </View>
  )
}

export function NetworkOfflineBannerProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { isOnline } = useNetworkStatus()

  return (
    <HeaderBannerProvider value={!isOnline ? <NetworkOfflineBanner /> : null}>
      {children}
    </HeaderBannerProvider>
  )
}
