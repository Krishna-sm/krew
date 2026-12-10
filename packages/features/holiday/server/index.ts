import type { Database } from "@krew/db"

import { DrizzleHolidayRepository } from "./repositories/drizzle-holiday-repository"
import {
  HolidayService,
  type IHolidayChangeHook,
} from "./services/holiday-service"

export function createHolidayModule(
  db: Database,
  changeHook?: IHolidayChangeHook
) {
  const repo = new DrizzleHolidayRepository(db)
  return {
    holidays: new HolidayService(repo, changeHook),
  }
}

export type HolidayModule = ReturnType<typeof createHolidayModule>

export { DrizzleHolidayRepository } from "./repositories/drizzle-holiday-repository"
export type {
  ActiveHolidayMatch,
  HolidayCalendarRecord,
  HolidayRecord,
  IHolidayRepository,
  WorkCalendarPolicyRecord,
} from "./repositories/holiday-repository"
export {
  HolidayService,
  isWeeklyOffDate,
  type IHolidayChangeHook,
  type ResolvedHolidayForDay,
} from "./services/holiday-service"
