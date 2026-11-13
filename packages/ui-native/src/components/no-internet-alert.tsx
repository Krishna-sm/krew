import type { ConnectionStatus } from "@krew/ui-shared/state-illustration"
import * as React from "react"
import { View, type StyleProp, type ViewStyle } from "react-native"

import { NoInternetIllustration } from "../illustration/no-internet"
import { Alert, type AlertAction } from "./alert"

export interface NoInternetAlertProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  status?: ConnectionStatus
  onRetry?: () => void | Promise<void>
  title?: React.ReactNode
  description?: React.ReactNode
  retryLabel?: React.ReactNode
  dismissible?: boolean
  testID?: string
  className?: string
  style?: StyleProp<ViewStyle>
}

export function NoInternetAlert({
  open,
  onOpenChange,
  status = "offline",
  onRetry,
  title = "No internet connection",
  description = "Check your connection and try again.",
  retryLabel = "Try again",
  dismissible = true,
  testID = "no-internet-alert",
  className,
  style,
}: NoInternetAlertProps) {
  const isReconnecting = status === "reconnecting"

  const handleRetry = React.useCallback(() => {
    if (isReconnecting) return
    void onRetry?.()
  }, [isReconnecting, onRetry])

  const actions: AlertAction[] = [
    {
      children: retryLabel,
      variant: "primary",
      onPress: isReconnecting ? undefined : handleRetry,
      buttonProps: {
        loading: isReconnecting,
        disabled: isReconnecting,
      },
      testID: "no-internet-alert-retry",
    },
  ]

  return (
    <Alert
      open={open}
      onOpenChange={onOpenChange}
      dismissible={dismissible}
      testID={testID}
      className={className}
      style={style}
      brand={
        <View
          testID="no-internet-alert-brand"
          className="w-48 items-center justify-center"
        >
          <NoInternetIllustration status={status} />
        </View>
      }
      title={title}
      description={description}
      actions={actions}
    />
  )
}
