import type { Database } from "@krew/db"

import { DrizzleShiftRepository } from "./repositories/drizzle-shift-repository"
import {
  ShiftService,
  type IShiftHolidayProvider,
  type IShiftWorkPolicyProvider,
} from "./services/shift-service"

export function createShiftModule(
  db: Database,
  providers?: {
    holidayProvider?: IShiftHolidayProvider
    workPolicyProvider?: IShiftWorkPolicyProvider
  }
) {
  const repo = new DrizzleShiftRepository(db)
  return {
    shifts: new ShiftService(
      repo,
      providers?.holidayProvider,
      providers?.workPolicyProvider
    ),
  }
}

export type ShiftModule = ReturnType<typeof createShiftModule>

export { DrizzleShiftRepository } from "./repositories/drizzle-shift-repository"
export type { IShiftRepository } from "./repositories/shift-repository"
export {
  getDefaultWeeklySchedule,
  ShiftService,
  type IShiftHolidayProvider,
  type IShiftWorkPolicyProvider,
  type ShiftHolidayMatch,
} from "./services/shift-service"
