import { useNetworkStatus } from "@/features/network"
import { useLocationGate } from "@/features/permissions"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui-native/components/toast"
import * as React from "react"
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
  const hours = date.getHours()
  const minutes = date.getMinutes()
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  const meridiem = hours >= 12 ? "pm" : "am"
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(hour12)}:${pad(minutes)} ${meridiem}`
}

export function formatPunchDate(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

export function usePunchCard(options?: UsePunchCardOptions) {
  const { t } = useT()
  const { isOnline } = useNetworkStatus()
  const locationGate = useLocationGate()

  const [status, setStatus] = React.useState<PunchStatus>(
    options?.initialStatus ?? "punched_in"
  )
  const [punchInTime, setPunchInTime] = React.useState<string | null>(
    options?.initialPunchIn ?? "09:30 am"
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
    options?.initialDate ?? "09-02-2024"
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
