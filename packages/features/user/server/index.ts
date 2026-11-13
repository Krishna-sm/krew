import type { Database } from "@krew/db"

import { DrizzleUserRepository } from "./repositories/drizzle-user-repository"
import { UserService } from "./services/user-service"

export function createUserModule(db: Database) {
  const users = new DrizzleUserRepository(db)
  return {
    users: new UserService(users),
  }
}

export type UserModule = ReturnType<typeof createUserModule>

export type { EmployeeRecord, UserProfile } from "./dtos/user"
export type { IUserRepository } from "./repositories/user-repository"
export type { UserService }
