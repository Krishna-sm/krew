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
  },
  denied: {
    description: "common.permissions.location.description",
  },
  blocked: {
    description: "common.permissions.location.blockedDescription",
  },
  "services-off": {
    description: "common.permissions.location.servicesOffDescription",
  },
} satisfies Record<MissingLocationStatus, { description: TranslationKey }>

function actionLabel(
  status: MissingLocationStatus,
  t: ReturnType<typeof useT>["t"]
): string {
  switch (status) {
    case "undetermined":
    case "denied":
      return t("common.actions.allow")
    case "blocked":
      return t("common.actions.openSettings")
    case "services-off":
      return t("common.actions.turnOn")
  }
}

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
          children: actionLabel(status, t),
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
        {actionLabel(status, t)}
      </Button>
    </View>
  )
}
