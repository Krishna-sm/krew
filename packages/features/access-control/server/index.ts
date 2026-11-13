import type { Database } from "@krew/db"

import { DrizzleAccessControlRepository } from "./repositories/drizzle-access-control-repository"
import { PolicyService } from "./services/policy-service"
import { RoleService } from "./services/role-service"

export function createAccessControlModule(db: Database) {
  const repository = new DrizzleAccessControlRepository(db)
  return {
    policy: new PolicyService(repository),
    roles: new RoleService(repository),
  }
}

export type { Actor } from "./dtos/actor"
export { can, effectiveRules, where } from "./policy"
