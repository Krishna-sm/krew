import type { AppRelease } from "@krew/contracts-app-release"
import { useT } from "@krew/locals/client"
import { Alert } from "@krew/ui-native/components/alert"
import { RingFillIllustration } from "@krew/ui-native/illustration"
import { View } from "react-native"

export interface AppUpdateSheetProps {
  update: AppRelease | null
  onUpdate: (update: AppRelease) => void
  onLater: () => void
}

export function AppUpdateSheet({
  update,
  onUpdate,
  onLater,
}: AppUpdateSheetProps) {
  const { t } = useT()

  return (
    <Alert
      open={update !== null}
      onOpenChange={(next) => {
        if (!next) onLater()
      }}
      testID="app-update-sheet"
      brand={
        <View className="w-48">
          <RingFillIllustration />
        </View>
      }
      title={t("common.appUpdate.title")}
      description={
        update
          ? t("common.appUpdate.description", { version: update.version })
          : undefined
      }
      actions={[
        {
          children: t("common.appUpdate.later"),
          variant: "ghost",
          onPress: onLater,
          testID: "app-update-later",
        },
        {
          children: t("common.appUpdate.update"),
          variant: "primary",
          onPress: () => {
            if (update) onUpdate(update)
          },
          testID: "app-update-install",
        },
      ]}
    />
  )
}
