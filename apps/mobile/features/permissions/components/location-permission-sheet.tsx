import type { TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { Button } from "@krew/ui-native/components/button"
import { Typography } from "@krew/ui-native/components/typography"
import { LocationIllustration } from "@krew/ui-native/illustration"
import { View } from "react-native"
import type { MissingLocationStatus } from "../location-permission-status"

const COPY = {
  undetermined: {
    description: "common.permissions.location.description",
    action: "common.actions.allow",
  },
  denied: {
    description: "common.permissions.location.description",
    action: "common.actions.allow",
  },
  blocked: {
    description: "common.permissions.location.blockedDescription",
    action: "common.actions.openSettings",
  },
  "services-off": {
    description: "common.permissions.location.servicesOffDescription",
    action: "common.actions.turnOn",
  },
} satisfies Record<
  MissingLocationStatus,
  {
    description: TranslationKey
    action: Extract<TranslationKey, `common.actions.${string}`>
  }
>

export interface LocationPermissionSheetProps {
  open: boolean
  status: MissingLocationStatus
  loading: boolean
  onAction: () => void
  onDismiss: () => void
}

export function LocationPermissionSheet({
  open,
  status,
  loading,
  onAction,
  onDismiss,
}: LocationPermissionSheetProps) {
  const { t } = useT()
  const copy = COPY[status]

  return (
    <Alert
      open={open}
      onOpenChange={(next) => {
        if (!next) onDismiss()
      }}
      testID="location-permission-sheet"
      brand={
        <View className="w-48">
          <LocationIllustration />
        </View>
      }
      title={t("common.permissions.location.title")}
      description={t(copy.description)}
      actions={[
        {
          children: t("common.actions.notNow"),
          variant: "ghost",
          onPress: onDismiss,
          testID: "location-permission-dismiss",
        },
        {
          children: t(copy.action),
          variant: "primary",
          onPress: onAction,
          buttonProps: { loading, disabled: loading },
          testID: "location-permission-action",
        },
      ]}
    />
  )
}

export interface LocationRequiredViewProps {
  status: MissingLocationStatus
  loading: boolean
  onAction: () => void
}

export function LocationRequiredView({
  status,
  loading,
  onAction,
}: LocationRequiredViewProps) {
  const { t } = useT()
  const copy = COPY[status]

  return (
    <View
      testID="location-required-view"
      className="flex-1 items-center justify-center p-6"
    >
      <View className="mb-4 w-48">
        <LocationIllustration />
      </View>
      <Typography
        variant="heading-20"
        color="text"
        accessibilityRole="header"
        className="text-center"
      >
        {t("common.permissions.location.title")}
      </Typography>
      <Typography
        variant="body-14"
        color="text-muted"
        className="mt-1.5 text-center"
      >
        {t(copy.description)}
      </Typography>
      <Button
        variant="primary"
        size="md"
        loading={loading}
        disabled={loading}
        onPress={onAction}
        className="mt-6"
        testID="location-required-action"
      >
        {/* eslint-disable-next-line krew/button-label -- the COPY type limits action to common.actions keys */}
        {t(copy.action)}
      </Button>
    </View>
  )
}
