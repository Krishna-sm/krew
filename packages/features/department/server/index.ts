import type { Database } from "@krew/db"

import { DrizzleDepartmentRepository } from "./repositories/drizzle-department-repository"
import { DepartmentService } from "./services/department-service"

export function createDepartmentModule(db: Database) {
  const repository = new DrizzleDepartmentRepository(db)
  return {
    departments: new DepartmentService(repository),
  }
}

export type DepartmentModule = ReturnType<typeof createDepartmentModule>

export type {
  DepartmentLead,
  DepartmentMember,
  DepartmentRecord,
  DepartmentSummary,
} from "./dtos/department"
export type { IDepartmentRepository } from "./repositories/department-repository"
export { DrizzleDepartmentRepository } from "./repositories/drizzle-department-repository"
export { DepartmentService } from "./services/department-service"
