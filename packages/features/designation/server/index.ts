import type { Database } from "@krew/db"

import { DrizzleDesignationRepository } from "./repositories/drizzle-designation-repository"
import { DesignationService } from "./services/designation-service"

export function createDesignationModule(db: Database) {
  const repository = new DrizzleDesignationRepository(db)
  return {
    designations: new DesignationService(repository),
  }
}

export type DesignationModule = ReturnType<typeof createDesignationModule>

export type { DesignationRecord, DesignationSummary } from "./dtos/designation"
export type { IDesignationRepository } from "./repositories/designation-repository"
export { DrizzleDesignationRepository } from "./repositories/drizzle-designation-repository"
export { DesignationService } from "./services/designation-service"
