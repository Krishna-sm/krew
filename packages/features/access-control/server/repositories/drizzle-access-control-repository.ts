import type { StoredRule } from "@krew/contracts-access-control"
import type { Database } from "@krew/db"
import { role, rolePolicy, user } from "@krew/db/schema"
import { and, asc, count, eq, isNull } from "drizzle-orm"
import type {
  IAccessControlRepository,
  RoleRecord,
  RoleSummary,
  StoredActor,
} from "./access-control-repository"

const roleSelect = { id: role.id, name: role.name, locked: role.locked }

const ruleSelect = {
  resource: rolePolicy.resource,
  action: rolePolicy.action,
  scopes: rolePolicy.scopes,
}

export class DrizzleAccessControlRepository implements IAccessControlRepository {
  constructor(private readonly db: Database) {}

  async findActor(userId: string): Promise<StoredActor | null> {
    const rows = await this.db
      .select({ role: roleSelect, rule: ruleSelect })
      .from(user)
      .innerJoin(role, eq(user.roleId, role.id))
      .leftJoin(rolePolicy, eq(rolePolicy.roleId, role.id))
      .where(and(eq(user.id, userId), isNull(user.archivedAt)))

    const [first] = rows
    if (!first) return null
    return {
      role: first.role,
      rules: rows.flatMap(({ rule }) => (rule ? [rule] : [])),
    }
  }

  async listRoles(): Promise<RoleSummary[]> {
    return this.db
      .select({ ...roleSelect, memberCount: count(user.id) })
      .from(role)
      .leftJoin(user, and(eq(user.roleId, role.id), isNull(user.archivedAt)))
      .groupBy(role.id)
      .orderBy(asc(role.createdAt), asc(role.id))
  }

  async findRole(roleId: string): Promise<RoleRecord | null> {
    const [row] = await this.db
      .select(roleSelect)
      .from(role)
      .where(eq(role.id, roleId))
      .limit(1)
    return row ?? null
  }

  async findRules(roleId: string): Promise<StoredRule[]> {
    return this.db
      .select(ruleSelect)
      .from(rolePolicy)
      .where(eq(rolePolicy.roleId, roleId))
  }

  async replaceRules(roleId: string, rules: StoredRule[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(rolePolicy).where(eq(rolePolicy.roleId, roleId))
      if (rules.length > 0) {
        await tx
          .insert(rolePolicy)
          .values(rules.map((rule) => ({ ...rule, roleId })))
      }
    })
  }
}
