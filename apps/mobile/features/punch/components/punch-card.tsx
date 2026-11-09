import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"
import { usePunchCard } from "../hooks/use-punch-card"
import { PunchProgressRing } from "./punch-progress-ring"

export interface PunchCardProps {
  /**
   * Optional custom test ID. Defaults to "punch-card".
   */
  testID?: string
  /**
   * Optional injected punch card state for external coordination or testing.
   */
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
      {/* Date Header - using brand-strong token */}
      <Typography
        variant="heading-20"
        color="brand-strong"
        className="font-semibold tracking-tight"
        testID={`${testID}-date`}
      >
        {dateDisplay}
      </Typography>

      {/* Main Content: Left (Timestamps + Button) & Right (Progress Ring) */}
      <View className="mt-4 flex-row items-center justify-between">
        {/* Left Column: Timestamps and Action Button */}
        <View className="flex-1 pr-3 flex-col justify-between">
          {/* Horizontal Timestamps Row */}
          <View className="mb-4 flex-row items-center justify-between">
            {/* Punch In */}
            <View>
              <Typography variant="caption-12" color="text-muted">
                {t("punch.punchInLabel")}
              </Typography>
              <Typography
                variant="heading-20"
                color="text"
                className="mt-0.5 font-semibold"
                testID={`${testID}-punch-in-time`}
              >
                {punchInTime ?? "--/--"}
              </Typography>
            </View>

            {/* Punch Out */}
            <View>
              <Typography variant="caption-12" color="text-muted">
                {t("punch.punchOutLabel")}
              </Typography>
              <Typography
                variant="heading-20"
                color="text"
                className="mt-0.5 font-semibold"
                testID={`${testID}-punch-out-time`}
              >
                {punchOutTime ?? "--/--"}
              </Typography>
            </View>
          </View>

          {/* Action Button: using design system tokens (primary variant + rounded-sheet) */}
          <Button
            variant="primary"
            size="md"
            loading={isBusy}
            disabled={!isOnline || isBusy}
            onPress={handlePunch}
            className="rounded-sheet w-full"
            testID={`${testID}-action-button`}
          >
            {isPunchedIn
              ? t("common.actions.punchOut")
              : t("common.actions.punchIn")}
          </Button>
        </View>

        {/* Right Column: Circular Progress Ring with centered hours */}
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
