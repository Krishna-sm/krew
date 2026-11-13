import { formatDisplayDate, formatDisplayTime } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"

import { useNetworkStatus } from "@/features/network"
import { useLocationGate } from "@/features/permissions"

import { getCurrentCoordinates } from "../current-coordinates"

export type PunchStatus = "punched_in" | "punched_out"

export interface UsePunchCardOptions {
  initialStatus?: PunchStatus
  initialPunchIn?: string | null
  initialPunchOut?: string | null
  initialHours?: string
  initialProgress?: number
  initialDate?: string
}

export function formatPunchTime(date: Date = new Date()): string {
  return formatDisplayTime(date)
}

export function formatPunchDate(date: Date = new Date()): string {
  return formatDisplayDate(date)
}

export function usePunchCard(options?: UsePunchCardOptions) {
  const { t } = useT()
  const { isOnline } = useNetworkStatus()
  const locationGate = useLocationGate()

  const [status, setStatus] = React.useState<PunchStatus>(
    options?.initialStatus ?? "punched_in"
  )
  const [punchInTime, setPunchInTime] = React.useState<string | null>(
    options?.initialPunchIn ?? "09:30 AM"
  )
  const [punchOutTime, setPunchOutTime] = React.useState<string | null>(
    options?.initialPunchOut ?? "-- / --"
  )
  const [workedHoursDisplay, setWorkedHoursDisplay] = React.useState<string>(
    options?.initialHours ?? "6 Hrs"
  )
  const [progress, setProgress] = React.useState<number>(
    options?.initialProgress ?? 0.75
  )
  const [dateDisplay] = React.useState<string>(
    options?.initialDate ?? "09 Feb 2024"
  )
  const [isPunching, setIsPunching] = React.useState<boolean>(false)

  const handlePunch = React.useCallback(async () => {
    if (!isOnline) {
      toast.error(t("punch.errors.networkOffline"), {
        description: t("punch.errors.networkOfflineDescription"),
      })
      return
    }

    setIsPunching(true)
    try {
      await locationGate.ensure(async () => {
        try {
          await getCurrentCoordinates()

          if (status === "punched_in") {
            setPunchOutTime(formatPunchTime(new Date()))
            setStatus("punched_out")
            toast.success(t("punch.success.punchedOut"))
          } else {
            setPunchInTime(formatPunchTime(new Date()))
            setPunchOutTime("-- / --")
            setWorkedHoursDisplay("0 Hrs")
            setProgress(0)
            setStatus("punched_in")
            toast.success(t("punch.success.punchedIn"))
          }
        } catch {
          toast.error(t("punch.errors.locationUnavailable"), {
            description: t("punch.errors.locationUnavailableDescription"),
          })
        }
      })
    } finally {
      setIsPunching(false)
    }
  }, [isOnline, locationGate, status, t])

  const isBusy = isPunching || locationGate.busy

  return {
    status,
    punchInTime,
    punchOutTime,
    workedHoursDisplay,
    progress,
    dateDisplay,
    isOnline,
    isBusy,
    handlePunch,
    locationSheetProps: locationGate.sheet,
  }
}
