import type { Database } from "@krew/db"
import { designation, user } from "@krew/db/schema"
import {
  and,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  isNull,
  ne,
  sql,
} from "drizzle-orm"

import type { DesignationRecord, DesignationSummary } from "../dtos/designation"
import type { IDesignationRepository } from "./designation-repository"

export class DrizzleDesignationRepository implements IDesignationRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<DesignationRecord | null> {
    const [row] = await this.db
      .select()
      .from(designation)
      .where(eq(designation.id, id))
      .limit(1)

    return row ?? null
  }

  async findByName(
    name: string,
    departmentId?: string | null
  ): Promise<DesignationRecord | null> {
    const conditions = [
      eq(sql`lower(${designation.name})`, name.toLowerCase().trim()),
    ]
    if (departmentId !== undefined) {
      conditions.push(
        departmentId === null
          ? isNull(designation.departmentId)
          : eq(designation.departmentId, departmentId)
      )
    }

    const [row] = await this.db
      .select()
      .from(designation)
      .where(and(...conditions))
      .limit(1)

    return row ?? null
  }

  async findActiveByName(
    name: string,
    departmentId?: string | null,
    excludeId?: string
  ): Promise<DesignationRecord | null> {
    const conditions = [
      eq(sql`lower(${designation.name})`, name.toLowerCase().trim()),
      isNull(designation.archivedAt),
    ]
    if (departmentId !== undefined) {
      conditions.push(
        departmentId === null
          ? isNull(designation.departmentId)
          : eq(designation.departmentId, departmentId)
      )
    }
    if (excludeId) {
      conditions.push(ne(designation.id, excludeId))
    }

    const [row] = await this.db
      .select()
      .from(designation)
      .where(and(...conditions))
      .limit(1)

    return row ?? null
  }

  async list(filter?: {
    search?: string
    includeArchived?: boolean
    status?: "active" | "archived"
    departmentId?: string
  }): Promise<DesignationSummary[]> {
    const conditions = []

    if (filter?.departmentId) {
      conditions.push(eq(designation.departmentId, filter.departmentId))
    }

    if (filter?.status === "active") {
      conditions.push(isNull(designation.archivedAt))
    } else if (filter?.status === "archived") {
      conditions.push(isNotNull(designation.archivedAt))
    } else if (!filter?.includeArchived) {
      conditions.push(isNull(designation.archivedAt))
    }

    if (filter?.search?.trim()) {
      const pattern = `%${filter.search.trim()}%`
      conditions.push(ilike(designation.name, pattern))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const rows = await this.db
      .select({
        id: designation.id,
        name: designation.name,
        description: designation.description,
        departmentId: designation.departmentId,
        createdAt: designation.createdAt,
        updatedAt: designation.updatedAt,
        archivedAt: designation.archivedAt,
        remark: designation.remark,
        headcount: sql<number>`coalesce((
          select count(*)::int
          from "user"
          where "user"."designation_id" = ${designation.id}
            and "user"."archivedAt" is null
        ), 0)`,
      })
      .from(designation)
      .where(whereClause)
      .orderBy(desc(designation.createdAt))

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      departmentId: r.departmentId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      archivedAt: r.archivedAt,
      remark: r.remark,
      headcount: Number(r.headcount),
    }))
  }

  async create(data: {
    name: string
    description?: string | null
    departmentId?: string | null
  }): Promise<DesignationRecord> {
    const [row] = await this.db
      .insert(designation)
      .values({
        name: data.name,
        description: data.description ?? null,
        departmentId: data.departmentId ?? null,
      })
      .returning()

    return row!
  }

  async update(
    id: string,
    patch: Partial<{
      name: string
      description: string | null
      departmentId: string | null
      archivedAt: Date | null
      remark: string | null
    }>
  ): Promise<DesignationRecord | null> {
    const [row] = await this.db
      .update(designation)
      .set({
        ...patch,
        updatedAt: new Date(),
      })
      .where(eq(designation.id, id))
      .returning()

    return row ?? null
  }

  async countActiveMembers(designationId: string): Promise<number> {
    const [row] = await this.db
      .select({
        count: sql<number>`count(*)::int`,
      })
      .from(user)
      .where(
        and(eq(user.designationId, designationId), isNull(user.archivedAt))
      )

    return Number(row?.count ?? 0)
  }

  async countAllMembers(designationId: string): Promise<number> {
    const [row] = await this.db
      .select({
        count: sql<number>`count(*)::int`,
      })
      .from(user)
      .where(eq(user.designationId, designationId))

    return Number(row?.count ?? 0)
  }

  async delete(id: string): Promise<DesignationRecord> {
    const [row] = await this.db
      .delete(designation)
      .where(eq(designation.id, id))
      .returning()

    return row!
  }

  async transferMembers(
    userIds: string[],
    targetDesignationId: string
  ): Promise<number> {
    if (userIds.length === 0) return 0

    const result = await this.db
      .update(user)
      .set({
        designationId: targetDesignationId,
        updatedAt: new Date(),
      })
      .where(and(inArray(user.id, userIds), isNull(user.archivedAt)))
      .returning({ id: user.id })

    return result.length
  }

  async archiveWithReassignment(
    id: string,
    remark?: string | null,
    reassignToId?: string
  ): Promise<{ reassignedCount: number }> {
    return this.db.transaction(async (tx) => {
      let reassignedCount = 0

      if (reassignToId) {
        const transferred = await tx
          .update(user)
          .set({
            designationId: reassignToId,
            updatedAt: new Date(),
          })
          .where(and(eq(user.designationId, id), isNull(user.archivedAt)))
          .returning({ id: user.id })

        reassignedCount = transferred.length
      }

      await tx
        .update(designation)
        .set({
          archivedAt: new Date(),
          remark: remark?.trim() ?? null,
          updatedAt: new Date(),
        })
        .where(eq(designation.id, id))

      return { reassignedCount }
    })
  }

  async unarchive(id: string): Promise<void> {
    await this.db
      .update(designation)
      .set({
        archivedAt: null,
        remark: null,
        updatedAt: new Date(),
      })
      .where(eq(designation.id, id))
  }
}
