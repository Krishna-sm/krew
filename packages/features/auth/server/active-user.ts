import type { Database } from "@krew/db"
import { user } from "@krew/db/schema"
import { and, eq, isNull } from "drizzle-orm"

export async function findActiveUserByPhone(db: Database, phoneNumber: string) {
  const [row] = await db
    .select({ name: user.name, email: user.email })
    .from(user)
    .where(
      and(eq(user.phoneNumber, phoneNumber.trim()), isNull(user.archivedAt))
    )
    .limit(1)
  return row
}
