import type { Database } from "@krew/db"

import { DrizzleShiftRepository } from "./repositories/drizzle-shift-repository"
import { ShiftService } from "./services/shift-service"

export function createShiftModule(db: Database) {
  const repo = new DrizzleShiftRepository(db)
  return {
    shifts: new ShiftService(repo),
  }
}

export type ShiftModule = ReturnType<typeof createShiftModule>

export { DrizzleShiftRepository } from "./repositories/drizzle-shift-repository"
export type { IShiftRepository } from "./repositories/shift-repository"
export {
  getDefaultWeeklySchedule,
  ShiftService,
} from "./services/shift-service"
