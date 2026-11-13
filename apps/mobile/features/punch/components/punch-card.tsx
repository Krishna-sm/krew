import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import { usePunchCard } from "../hooks/use-punch-card"
import { PunchProgressRing } from "./punch-progress-ring"

export interface PunchCardProps {
  testID?: string
  cardState?: ReturnType<typeof usePunchCard>
}

export function PunchCard({
  testID = "punch-card",
  cardState: externalCardState,
}: PunchCardProps) {
  const { t } = useT()
  const internalCardState = usePunchCard()
  const state = externalCardState ?? internalCardState

  const {
    status,
    punchInTime,
    punchOutTime,
    workedHoursDisplay,
    progress,
    dateDisplay,
    isOnline,
    isBusy,
    handlePunch,
  } = state

  const isPunchedIn = status === "punched_in"

  return (
    <View
      testID={testID}
      className="rounded-sheet border border-border bg-surface p-5"
    >
      <Typography
        variant="heading-20"
        color="brand-strong"
        className="font-semibold tracking-tight"
        testID={`${testID}-date`}
      >
        {dateDisplay}
      </Typography>

      <View className="mt-4 flex-row items-center justify-between">
        <View className="flex-1 flex-col justify-between pr-3">
          <View className="mb-4 flex-row items-center justify-between gap-4">
            <View>
              <Typography variant="caption-12" color="text-muted">
                {t("punch.punchInLabel")}
              </Typography>
              <Typography
                variant="heading-20"
                color="text"
                className="mt-1 font-semibold"
                testID={`${testID}-punch-in-time`}
              >
                {punchInTime ?? "-- / --"}
              </Typography>
            </View>

            <View>
              <Typography variant="caption-12" color="text-muted">
                {t("punch.punchOutLabel")}
              </Typography>
              <Typography
                variant="heading-20"
                color="text"
                className="mt-1 font-semibold"
                testID={`${testID}-punch-out-time`}
              >
                {punchOutTime ?? "-- / --"}
              </Typography>
            </View>
          </View>

          <Button
            variant="primary"
            size="md"
            loading={isBusy}
            disabled={!isOnline || isBusy}
            onPress={handlePunch}
            className="w-full rounded-sheet"
            testID={`${testID}-action-button`}
          >
            {isPunchedIn
              ? t("common.actions.punchOut")
              : t("common.actions.punchIn")}
          </Button>
        </View>

        <PunchProgressRing
          progress={progress}
          label={workedHoursDisplay}
          size={92}
          strokeWidth={7}
          testID={`${testID}-progress-ring`}
        />
      </View>
    </View>
  )
}
