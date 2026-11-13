import type { Database } from "@krew/db"
import { department, role, user } from "@krew/db/schema"
import { ConflictError } from "@krew/infra/errors"
import {
  and,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"

import type {
  DepartmentMember,
  DepartmentRecord,
  DepartmentSummary,
} from "../dtos/department"
import type { IDepartmentRepository } from "./department-repository"

export class DrizzleDepartmentRepository implements IDepartmentRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<DepartmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(department)
      .where(eq(department.id, id))
      .limit(1)

    return row ?? null
  }

  async findBySlug(slug: string): Promise<DepartmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(department)
      .where(eq(sql`lower(${department.slug})`, slug.toLowerCase()))
      .limit(1)

    return row ?? null
  }

  async findByName(name: string): Promise<DepartmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(department)
      .where(eq(sql`lower(${department.name})`, name.toLowerCase().trim()))
      .limit(1)

    return row ?? null
  }

  async findByCode(code: string): Promise<DepartmentRecord | null> {
    const [row] = await this.db
      .select()
      .from(department)
      .where(eq(sql`lower(${department.code})`, code.toLowerCase().trim()))
      .limit(1)

    return row ?? null
  }

  async findActiveByName(
    name: string,
    excludeId?: string
  ): Promise<DepartmentRecord | null> {
    const conditions = [
      eq(sql`lower(${department.name})`, name.toLowerCase().trim()),
      isNull(department.archivedAt),
    ]
    if (excludeId) {
      conditions.push(ne(department.id, excludeId))
    }

    const [row] = await this.db
      .select()
      .from(department)
      .where(and(...conditions))
      .limit(1)

    return row ?? null
  }

  async findActiveByCode(
    code: string,
    excludeId?: string
  ): Promise<DepartmentRecord | null> {
    const conditions = [
      eq(sql`lower(${department.code})`, code.toLowerCase().trim()),
      isNull(department.archivedAt),
    ]
    if (excludeId) {
      conditions.push(ne(department.id, excludeId))
    }

    const [row] = await this.db
      .select()
      .from(department)
      .where(and(...conditions))
      .limit(1)

    return row ?? null
  }

  async list(filter?: {
    search?: string
    includeArchived?: boolean
    status?: "active" | "archived"
  }): Promise<DepartmentSummary[]> {
    const leadUser = alias(user, "lead_user")
    const conditions = []

    if (filter?.status === "active") {
      conditions.push(isNull(department.archivedAt))
    } else if (filter?.status === "archived") {
      conditions.push(isNotNull(department.archivedAt))
    } else if (!filter?.includeArchived) {
      conditions.push(isNull(department.archivedAt))
    }

    if (filter?.search?.trim()) {
      const pattern = `%${filter.search.trim()}%`
      conditions.push(
        or(
          ilike(department.name, pattern),
          ilike(department.code, pattern),
          ilike(department.slug, pattern),
          ilike(leadUser.name, pattern)
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const rows = await this.db
      .select({
        id: department.id,
        name: department.name,
        code: department.code,
        slug: department.slug,
        description: department.description,
        leadId: department.leadId,
        createdAt: department.createdAt,
        updatedAt: department.updatedAt,
        archivedAt: department.archivedAt,
        remark: department.remark,
        memberCount: sql<number>`coalesce((
          select count(*)::int
          from "user"
          where "user"."department_id" = ${department.id}
            and "user"."archivedAt" is null
        ), 0)`,
        leadName: leadUser.name,
        leadEmail: leadUser.email,
        leadImage: leadUser.image,
      })
      .from(department)
      .leftJoin(leadUser, eq(department.leadId, leadUser.id))
      .where(whereClause)
      .orderBy(desc(department.createdAt))

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      slug: r.slug,
      description: r.description,
      leadId: r.leadId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      archivedAt: r.archivedAt,
      remark: r.remark,
      memberCount: Number(r.memberCount),
      lead: r.leadId
        ? {
            id: r.leadId,
            name: r.leadName ?? "",
            email: r.leadEmail ?? "",
            image: r.leadImage ?? null,
          }
        : null,
    }))
  }

  async create(data: {
    name: string
    code: string
    slug: string
    description?: string | null
    leadId?: string | null
  }): Promise<DepartmentRecord> {
    const [row] = await this.db
      .insert(department)
      .values({
        name: data.name,
        code: data.code,
        slug: data.slug,
        description: data.description ?? null,
        leadId: data.leadId ?? null,
      })
      .returning()

    return row!
  }

  async update(
    id: string,
    patch: Partial<{
      name: string
      code: string
      slug: string
      description: string | null
      leadId: string | null
      archivedAt: Date | null
      remark: string | null
    }>
  ): Promise<DepartmentRecord | null> {
    const [row] = await this.db
      .update(department)
      .set({
        ...patch,
        updatedAt: new Date(),
      })
      .where(eq(department.id, id))
      .returning()

    return row ?? null
  }

  async archive(id: string, remark: string): Promise<void> {
    await this.db
      .update(department)
      .set({
        archivedAt: new Date(),
        remark: remark.trim(),
        updatedAt: new Date(),
      })
      .where(eq(department.id, id))
  }

  async unarchive(id: string): Promise<void> {
    try {
      await this.db
        .update(department)
        .set({
          archivedAt: null,
          remark: null,
          updatedAt: new Date(),
        })
        .where(eq(department.id, id))
    } catch (err: unknown) {
      const pgErr = err as { code?: string }
      if (pgErr?.code === "23505") {
        throw new ConflictError(
          "DEPARTMENT_NAME_EXISTS",
          "Cannot restore department: an active department with this name or code already exists"
        )
      }
      throw err
    }
  }

  async countActiveMembers(departmentId: string): Promise<number> {
    const [row] = await this.db
      .select({
        count: sql<number>`count(*)::int`,
      })
      .from(user)
      .where(and(eq(user.departmentId, departmentId), isNull(user.archivedAt)))

    return Number(row?.count ?? 0)
  }

  async countAllMembers(departmentId: string): Promise<number> {
    const [row] = await this.db
      .select({
        count: sql<number>`count(*)::int`,
      })
      .from(user)
      .where(eq(user.departmentId, departmentId))

    return Number(row?.count ?? 0)
  }

  async delete(id: string): Promise<DepartmentRecord> {
    const [row] = await this.db
      .delete(department)
      .where(eq(department.id, id))
      .returning()

    return row!
  }

  async findMembers(departmentId: string): Promise<DepartmentMember[]> {
    const rows = await this.db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: role.name,
      })
      .from(user)
      .innerJoin(role, eq(user.roleId, role.id))
      .where(and(eq(user.departmentId, departmentId), isNull(user.archivedAt)))
      .orderBy(user.name)

    return rows
  }

  async transferMembers(
    userIds: string[],
    targetDepartmentId: string
  ): Promise<number> {
    if (userIds.length === 0) return 0

    const result = await this.db
      .update(user)
      .set({
        departmentId: targetDepartmentId,
        updatedAt: new Date(),
      })
      .where(and(inArray(user.id, userIds), isNull(user.archivedAt)))
      .returning({ id: user.id })

    return result.length
  }
}
