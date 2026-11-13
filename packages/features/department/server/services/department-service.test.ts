import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"
import { beforeEach, describe, expect, it } from "vitest"

import type {
  DepartmentMember,
  DepartmentRecord,
  DepartmentSummary,
} from "../dtos/department"
import type { IDepartmentRepository } from "../repositories/department-repository"
import { DepartmentService } from "./department-service"

class InMemoryDepartmentRepository implements IDepartmentRepository {
  public departments: DepartmentRecord[] = []
  public membersByDepartment: Map<string, DepartmentMember[]> = new Map()

  async findById(id: string): Promise<DepartmentRecord | null> {
    return this.departments.find((d) => d.id === id) ?? null
  }

  async findBySlug(slug: string): Promise<DepartmentRecord | null> {
    return (
      this.departments.find(
        (d) => d.slug.toLowerCase() === slug.toLowerCase()
      ) ?? null
    )
  }

  async findByName(name: string): Promise<DepartmentRecord | null> {
    return (
      this.departments.find(
        (d) => d.name.toLowerCase() === name.toLowerCase()
      ) ?? null
    )
  }

  async findByCode(code: string): Promise<DepartmentRecord | null> {
    return (
      this.departments.find(
        (d) => d.code.toLowerCase() === code.toLowerCase()
      ) ?? null
    )
  }

  async findActiveByName(
    name: string,
    excludeId?: string
  ): Promise<DepartmentRecord | null> {
    return (
      this.departments.find(
        (d) =>
          d.name.toLowerCase() === name.toLowerCase() &&
          d.archivedAt === null &&
          (!excludeId || d.id !== excludeId)
      ) ?? null
    )
  }

  async findActiveByCode(
    code: string,
    excludeId?: string
  ): Promise<DepartmentRecord | null> {
    return (
      this.departments.find(
        (d) =>
          d.code.toLowerCase() === code.toLowerCase() &&
          d.archivedAt === null &&
          (!excludeId || d.id !== excludeId)
      ) ?? null
    )
  }

  async list(filter?: {
    search?: string
    includeArchived?: boolean
  }): Promise<DepartmentSummary[]> {
    let list = this.departments
    if (!filter?.includeArchived) {
      list = list.filter((d) => d.archivedAt === null)
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase()
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.slug.toLowerCase().includes(q)
      )
    }
    return list.map((d) => ({
      ...d,
      memberCount: this.membersByDepartment.get(d.id)?.length ?? 0,
      lead: null,
    }))
  }

  async create(data: {
    name: string
    code: string
    slug: string
    description?: string | null
    leadId?: string | null
  }): Promise<DepartmentRecord> {
    const record: DepartmentRecord = {
      id: crypto.randomUUID(),
      name: data.name,
      code: data.code,
      slug: data.slug,
      description: data.description ?? null,
      leadId: data.leadId ?? null,
      createdAt: new Date(),
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }
    this.departments.push(record)
    return record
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
    }>
  ): Promise<DepartmentRecord | null> {
    const dept = this.departments.find((d) => d.id === id)
    if (!dept) return null
    Object.assign(dept, patch, { updatedAt: new Date() })
    return dept
  }

  async archive(id: string, remark: string): Promise<void> {
    const dept = this.departments.find((d) => d.id === id)
    if (dept) {
      dept.archivedAt = new Date()
      dept.remark = remark
      dept.updatedAt = new Date()
    }
  }

  async unarchive(id: string): Promise<void> {
    const dept = this.departments.find((d) => d.id === id)
    if (dept) {
      dept.archivedAt = null
      dept.remark = null
      dept.updatedAt = new Date()
    }
  }

  async countActiveMembers(departmentId: string): Promise<number> {
    return this.membersByDepartment.get(departmentId)?.length ?? 0
  }

  async countAllMembers(departmentId: string): Promise<number> {
    return this.membersByDepartment.get(departmentId)?.length ?? 0
  }

  async delete(id: string): Promise<DepartmentRecord> {
    const idx = this.departments.findIndex((d) => d.id === id)
    if (idx === -1) throw new Error("Department not found")
    const [deleted] = this.departments.splice(idx, 1)
    return deleted!
  }

  async findMembers(departmentId: string): Promise<DepartmentMember[]> {
    return this.membersByDepartment.get(departmentId) ?? []
  }

  async transferMembers(
    userIds: string[],
    targetDepartmentId: string
  ): Promise<number> {
    const current = this.membersByDepartment.get(targetDepartmentId) ?? []
    this.membersByDepartment.set(targetDepartmentId, [
      ...current,
      ...userIds.map((id) => ({
        id,
        name: `User ${id}`,
        email: `${id}@krew.app`,
        image: null,
        role: "employee",
      })),
    ])
    return userIds.length
  }
}

describe("DepartmentService", () => {
  let repo: InMemoryDepartmentRepository
  let service: DepartmentService

  beforeEach(() => {
    repo = new InMemoryDepartmentRepository()
    service = new DepartmentService(repo)
  })

  describe("createDepartment", () => {
    it("creates department and auto-generates slug from name", async () => {
      const dept = await service.createDepartment({
        name: "DevOps & Cloud",
        code: "DEVOPS",
        description: "Infrastructure and platform team",
      })

      expect(dept.name).toBe("DevOps & Cloud")
      expect(dept.code).toBe("DEVOPS")
      expect(dept.slug).toBe("devops-cloud")
      expect(dept.description).toBe("Infrastructure and platform team")
      expect(dept.archivedAt).toBeNull()
    })

    it("rejects duplicate department name even if existing department is archived", async () => {
      const dept = await service.createDepartment({
        name: "Mobile",
        code: "MOB",
      })
      await service.archiveDepartment(dept.id, "Closing mobile team")

      await expect(
        service.createDepartment({
          name: "mobile",
          code: "MOB2",
        })
      ).rejects.toThrow(ConflictError)
    })

    it("rejects duplicate active department name", async () => {
      await service.createDepartment({
        name: "Mobile",
        code: "MOB",
      })

      await expect(
        service.createDepartment({
          name: "mobile",
          code: "MOB2",
        })
      ).rejects.toThrow(ConflictError)
    })

    it("rejects duplicate active department code", async () => {
      await service.createDepartment({
        name: "Human Resource",
        code: "HR",
      })

      await expect(
        service.createDepartment({
          name: "People Ops",
          code: "hr",
        })
      ).rejects.toThrow(ConflictError)
    })
  })

  describe("updateDepartment", () => {
    it("updates name and auto-syncs slug", async () => {
      const created = await service.createDepartment({
        name: "Programming",
        code: "PROG",
      })

      const updated = await service.updateDepartment(created.id, {
        name: "Software Engineering",
      })

      expect(updated.name).toBe("Software Engineering")
      expect(updated.slug).toBe("software-engineering")
    })

    it("rejects update if new name collides with another department", async () => {
      await service.createDepartment({
        name: "Mobile",
        code: "MOB",
      })
      const ios = await service.createDepartment({
        name: "iOS Pod",
        code: "IOS",
      })

      await expect(
        service.updateDepartment(ios.id, {
          name: "Mobile",
        })
      ).rejects.toThrow(ConflictError)
    })

    it("allows updating code and leadId", async () => {
      const dept = await service.createDepartment({
        name: "Information Technology",
        code: "IT",
      })

      const leadId = crypto.randomUUID()
      const updated = await service.updateDepartment(dept.id, {
        code: "INFRA",
        leadId,
      })

      expect(updated.code).toBe("INFRA")
      expect(updated.leadId).toBe(leadId)
    })

    it("throws NotFoundError if department does not exist", async () => {
      await expect(
        service.updateDepartment(crypto.randomUUID(), {
          name: "Nonexistent",
        })
      ).rejects.toThrow(NotFoundError)
    })
  })

  describe("archiveDepartment", () => {
    it("safeguards against archiving if active members are assigned", async () => {
      const dept = await service.createDepartment({
        name: "Mobile",
        code: "MOB",
      })

      repo.membersByDepartment.set(dept.id, [
        {
          id: crypto.randomUUID(),
          name: "Alex",
          email: "alex@krew.app",
          image: null,
          role: "employee",
        },
      ])

      await expect(
        service.archiveDepartment(dept.id, "Reorganizing teams")
      ).rejects.toThrow(ValidationError)
    })

    it("archives successfully and stores remark when active member count is 0", async () => {
      const dept = await service.createDepartment({
        name: "Mobile",
        code: "MOB",
      })

      await service.archiveDepartment(dept.id, "Consolidated into Mobile team")
      const archived = await repo.findById(dept.id)
      expect(archived?.archivedAt).not.toBeNull()
      expect(archived?.remark).toBe("Consolidated into Mobile team")
    })
  })

  describe("unarchiveDepartment", () => {
    it("restores an archived department and clears remark", async () => {
      const dept = await service.createDepartment({
        name: "Security",
        code: "SEC",
      })

      await service.archiveDepartment(dept.id, "Temporarily dissolved")
      const restored = await service.unarchiveDepartment(dept.id)

      expect(restored.archivedAt).toBeNull()
      expect(restored.remark).toBeNull()
    })

    it("returns unchanged department if already active", async () => {
      const dept = await service.createDepartment({
        name: "Design",
        code: "DSGN",
      })

      const result = await service.unarchiveDepartment(dept.id)
      expect(result.id).toBe(dept.id)
      expect(result.archivedAt).toBeNull()
    })

    it("throws NotFoundError if department does not exist", async () => {
      await expect(
        service.unarchiveDepartment(crypto.randomUUID())
      ).rejects.toThrow(NotFoundError)
    })

    it("rejects restoring if an active department with the same name already exists", async () => {
      const dept1 = await service.createDepartment({
        name: "DevOps",
        code: "DEVOPS",
      })
      await service.archiveDepartment(dept1.id, "Archived old devops")

      repo.departments.push({
        id: crypto.randomUUID(),
        name: "DevOps",
        code: "DEVOPS2",
        slug: "devops-2",
        description: null,
        leadId: null,
        createdAt: new Date(),
        updatedAt: null,
        archivedAt: null,
        remark: null,
      })

      await expect(service.unarchiveDepartment(dept1.id)).rejects.toThrow(
        ConflictError
      )
    })
  })

  describe("getDepartment and getDepartmentBySlug", () => {
    it("fetches department by id and throws NotFoundError when missing", async () => {
      const dept = await service.createDepartment({
        name: "Security",
        code: "SEC",
      })
      const found = await service.getDepartment(dept.id)
      expect(found.id).toBe(dept.id)

      await expect(service.getDepartment(crypto.randomUUID())).rejects.toThrow(
        NotFoundError
      )
    })

    it("fetches department by slug and throws NotFoundError when missing", async () => {
      const dept = await service.createDepartment({
        name: "Quality Assurance",
        code: "QA",
      })
      const found = await service.getDepartmentBySlug(dept.slug)
      expect(found.id).toBe(dept.id)

      await expect(
        service.getDepartmentBySlug("non-existent-slug")
      ).rejects.toThrow(NotFoundError)
    })
  })

  describe("deleteDepartment", () => {
    it("deletes a department and returns the deleted document", async () => {
      const dept = await service.createDepartment({
        name: "Security Ops",
        code: "SECOPS",
      })

      const deleted = await service.deleteDepartment(dept.id)
      expect(deleted.id).toBe(dept.id)
      expect(deleted.name).toBe("Security Ops")
      expect(repo.departments).toHaveLength(0)
    })

    it("throws NotFoundError if department does not exist", async () => {
      await expect(
        service.deleteDepartment("00000000-0000-4000-8000-0000000000ff")
      ).rejects.toThrow(NotFoundError)
    })

    it("throws ConflictError if members still belong to the department", async () => {
      const dept = await service.createDepartment({
        name: "Infrastructure",
        code: "INFRA",
      })
      repo.membersByDepartment.set(dept.id, [
        {
          id: "u-1",
          name: "Alice",
          email: "alice@krew.test",
          image: null,
          role: "employee",
        },
      ])

      await expect(service.deleteDepartment(dept.id)).rejects.toThrow(
        ConflictError
      )
    })
  })

  describe("transferMembers", () => {
    it("rejects transfer if target department is archived", async () => {
      const dept = await service.createDepartment({
        name: "Legacy",
        code: "LEG",
      })
      await service.archiveDepartment(dept.id, "Archiving legacy department")

      await expect(
        service.transferMembers(dept.id, [crypto.randomUUID()])
      ).rejects.toThrow(ValidationError)
    })
  })
})
