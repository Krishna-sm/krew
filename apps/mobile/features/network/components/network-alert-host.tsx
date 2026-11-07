import { useT } from "@krew/locals/client"
import { NoInternetAlert } from "@krew/ui-native/components/no-internet-alert"
import { Notice } from "@krew/ui-native/components/notice"
import { useSegments } from "expo-router"
import * as React from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useNetworkStatus } from "../hooks/use-network-status"
import { closeNetworkAlert, useNetworkAlert } from "../network-alert-store"
import { getIsOnline } from "../network-state"

const ONLINE_CLOSE_DELAY_MS = 1000

export function NetworkAlertHost() {
  const { open, onRetry: actionRetry } = useNetworkAlert()
  const { status, retry: refreshStatus } = useNetworkStatus()
  const insets = useSafeAreaInsets()
  const { t } = useT()
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  let segments: string[] = []
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    segments = useSegments() as string[]
  } catch {
    segments = []
  }

  const isAuthRoute =
    segments[0] === "login" ||
    segments[0] === "verify-otp" ||
    segments[0] === "onboarding"
  const isOffline = status === "offline" || status === "reconnecting"
  const showBanner = isOffline && !isAuthRoute

  React.useEffect(() => {
    if (open && status === "online") {
      closeTimerRef.current = setTimeout(() => {
        closeNetworkAlert()
        void actionRetry?.()
      }, ONLINE_CLOSE_DELAY_MS)

      return () => {
        if (closeTimerRef.current) {
          clearTimeout(closeTimerRef.current)
          closeTimerRef.current = null
        }
      }
    }
  }, [open, status, actionRetry])

  const handleRetry = React.useCallback(async () => {
    await refreshStatus()
    if (getIsOnline() && actionRetry) {
      await actionRetry()
    }
  }, [refreshStatus, actionRetry])

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    if (!nextOpen) {
      closeNetworkAlert()
    }
  }, [])

  return (
    <>
      {showBanner ? (
        <View
          testID="network-offline-banner"
          style={{
            position: "absolute",
            top: insets.top,
            left: 0,
            right: 0,
            zIndex: 999,
          }}
          className="px-4 pt-1 pb-2"
          pointerEvents="box-none"
        >
          <Notice
            variant="warning"
            title={t("common.status.offline")}
            description={t("common.status.offlineDescription")}
            testID="offline-banner"
          />
        </View>
      ) : null}
      <NoInternetAlert
        testID="no-internet-alert"
        open={open}
        onOpenChange={handleOpenChange}
        status={status}
        onRetry={handleRetry}
      />
    </>
  )
}
