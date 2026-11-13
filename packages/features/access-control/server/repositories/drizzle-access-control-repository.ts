import type { StoredRule } from "@krew/contracts-access-control"
import type { Database } from "@krew/db"
import { ROLE_IDS, role, rolePolicy, user } from "@krew/db/schema"
import { and, asc, count, eq, ilike, isNull } from "drizzle-orm"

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

  async findRoleByName(name: string): Promise<RoleRecord | null> {
    const [row] = await this.db
      .select(roleSelect)
      .from(role)
      .where(ilike(role.name, name))
      .limit(1)
    return row ?? null
  }

  async countMembers(roleId: string): Promise<number> {
    const [row] = await this.db
      .select({ count: count(user.id) })
      .from(user)
      .where(and(eq(user.roleId, roleId), isNull(user.archivedAt)))
    return Number(row?.count ?? 0)
  }

  async createRole(data: { name: string }): Promise<RoleRecord> {
    const [created] = await this.db
      .insert(role)
      .values({
        name: data.name,
        locked: false,
      })
      .returning(roleSelect)
    if (!created) {
      throw new Error("Failed to create role")
    }
    return created
  }

  async editRole(roleId: string, data: { name: string }): Promise<RoleRecord> {
    const [updated] = await this.db
      .update(role)
      .set({
        name: data.name,
        updatedAt: new Date(),
      })
      .where(eq(role.id, roleId))
      .returning(roleSelect)
    if (!updated) {
      throw new Error("Failed to update role")
    }
    return updated
  }

  async deleteRole(roleId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .update(user)
        .set({ roleId: ROLE_IDS.employee })
        .where(eq(user.roleId, roleId))
      await tx.delete(rolePolicy).where(eq(rolePolicy.roleId, roleId))
      await tx.delete(role).where(eq(role.id, roleId))
    })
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
