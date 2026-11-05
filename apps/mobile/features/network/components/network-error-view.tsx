import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Typography } from "@krew/ui-native/components/typography"
import { NoInternetIllustration } from "@krew/ui-native/illustration"
import * as React from "react"
import { View, type StyleProp, type ViewStyle } from "react-native"

export interface NetworkErrorViewProps {
  title?: React.ReactNode
  description?: React.ReactNode
  retryLabel?: React.ReactNode
  onRetry?: () => void | Promise<void>
  loading?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
}

export function NetworkErrorView({
  title,
  description,
  retryLabel,
  onRetry,
  loading = false,
  className,
  style,
  testID = "network-error-view",
}: NetworkErrorViewProps) {
  const { t } = useT()

  return (
    <View
      testID={testID}
      style={style}
      className={["flex-1 items-center justify-center bg-bg p-6", className]
        .filter(Boolean)
        .join(" ")}
    >
      <View className="mb-4 w-44 items-center justify-center">
        <NoInternetIllustration status="offline" />
      </View>
      <Typography
        variant="heading-20"
        color="text"
        accessibilityRole="header"
        className="text-center font-semibold"
      >
        {title ?? t("common.status.offline")}
      </Typography>
      <Typography
        variant="body-14"
        color="text-muted"
        className="mt-1.5 text-center"
      >
        {description ?? t("common.status.offlineDescription")}
      </Typography>
      {onRetry ? (
        <View className="mt-6 w-full max-w-[200px]">
          <Button
            variant="primary"
            size="md"
            loading={loading}
            disabled={loading}
            onPress={onRetry}
            className="w-full"
          >
            <Button.Label>
              {retryLabel ?? t("common.actions.retry")}
            </Button.Label>
          </Button>
        </View>
      ) : null}
    </View>
  )
}
