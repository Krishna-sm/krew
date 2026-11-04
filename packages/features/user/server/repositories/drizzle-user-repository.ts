import type { Database } from "@krew/db"
import { user } from "@krew/db/schema"
import { and, eq, isNull } from "drizzle-orm"
import type { UserProfile } from "../dtos/user"
import type { IUserRepository } from "./user-repository"

const profileSelect = {
  id: user.id,
  name: user.name,
  email: user.email,
  phoneNumber: user.phoneNumber,
  designationId: user.designationId,
}

export class DrizzleUserRepository implements IUserRepository {
  constructor(private readonly db: Database) {}

  async findProfileById(id: string): Promise<UserProfile | null> {
    const [row] = await this.db
      .select(profileSelect)
      .from(user)
      .where(and(eq(user.id, id), isNull(user.archivedAt)))
      .limit(1)
    return row ?? null
  }
}
