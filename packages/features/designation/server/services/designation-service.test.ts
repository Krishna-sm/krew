import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"
import { beforeEach, describe, expect, it } from "vitest"

import type { DesignationRecord, DesignationSummary } from "../dtos/designation"
import type { IDesignationRepository } from "../repositories/designation-repository"
import { DesignationService } from "./designation-service"

class MockDesignationRepository implements IDesignationRepository {
  public designations: DesignationRecord[] = []
  public activeMembersCount: Record<string, number> = {}

  async findById(id: string): Promise<DesignationRecord | null> {
    return this.designations.find((d) => d.id === id) ?? null
  }

  async findByName(
    name: string,
    departmentId?: string | null
  ): Promise<DesignationRecord | null> {
    return (
      this.designations.find(
        (d) =>
          d.name.toLowerCase() === name.toLowerCase().trim() &&
          (departmentId === undefined ||
            (d.departmentId ?? null) === (departmentId ?? null))
      ) ?? null
    )
  }

  async findActiveByName(
    name: string,
    departmentId?: string | null,
    excludeId?: string
  ): Promise<DesignationRecord | null> {
    return (
      this.designations.find(
        (d) =>
          d.name.toLowerCase() === name.toLowerCase().trim() &&
          d.archivedAt === null &&
          (departmentId === undefined ||
            (d.departmentId ?? null) === (departmentId ?? null)) &&
          d.id !== excludeId
      ) ?? null
    )
  }

  async list(filter?: {
    search?: string
    includeArchived?: boolean
    status?: "active" | "archived"
    departmentId?: string
  }): Promise<DesignationSummary[]> {
    let items = this.designations
    if (filter?.departmentId) {
      items = items.filter((d) => d.departmentId === filter.departmentId)
    }
    return items.map((d) => ({
      ...d,
      headcount: this.activeMembersCount[d.id] ?? 0,
    }))
  }

  async create(data: {
    name: string
    description?: string | null
    departmentId?: string | null
  }): Promise<DesignationRecord> {
    const record: DesignationRecord = {
      id: `id-${this.designations.length + 1}`,
      name: data.name,
      description: data.description ?? null,
      departmentId: data.departmentId ?? null,
      createdAt: new Date(),
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }
    this.designations.push(record)
    return record
  }

  async update(
    id: string,
    patch: Partial<DesignationRecord>
  ): Promise<DesignationRecord | null> {
    const item = this.designations.find((d) => d.id === id)
    if (!item) return null
    Object.assign(item, patch, { updatedAt: new Date() })
    return item
  }

  async countActiveMembers(designationId: string): Promise<number> {
    return this.activeMembersCount[designationId] ?? 0
  }

  async countAllMembers(designationId: string): Promise<number> {
    return this.activeMembersCount[designationId] ?? 0
  }

  async delete(id: string): Promise<DesignationRecord> {
    const idx = this.designations.findIndex((d) => d.id === id)
    if (idx === -1) throw new Error("Designation not found")
    const [deleted] = this.designations.splice(idx, 1)
    return deleted!
  }

  async transferMembers(
    userIds: string[],
    targetDesignationId: string
  ): Promise<number> {
    this.activeMembersCount[targetDesignationId] =
      (this.activeMembersCount[targetDesignationId] ?? 0) + userIds.length
    return userIds.length
  }

  async archiveWithReassignment(
    id: string,
    remark?: string | null,
    reassignToId?: string
  ): Promise<{ reassignedCount: number }> {
    const item = this.designations.find((d) => d.id === id)
    if (!item) return { reassignedCount: 0 }

    let reassignedCount = 0
    if (reassignToId) {
      reassignedCount = this.activeMembersCount[id] ?? 0
      this.activeMembersCount[reassignToId] =
        (this.activeMembersCount[reassignToId] ?? 0) + reassignedCount
      this.activeMembersCount[id] = 0
    }

    item.archivedAt = new Date()
    item.remark = remark ?? null
    item.updatedAt = new Date()
    return { reassignedCount }
  }

  async unarchive(id: string): Promise<void> {
    const item = this.designations.find((d) => d.id === id)
    if (item) {
      item.archivedAt = null
      item.remark = null
      item.updatedAt = new Date()
    }
  }
}

describe("DesignationService", () => {
  let repo: MockDesignationRepository
  let service: DesignationService

  beforeEach(() => {
    repo = new MockDesignationRepository()
    service = new DesignationService(repo)
  })

  describe("createDesignation", () => {
    it("creates a designation when name is unique", async () => {
      const created = await service.createDesignation({
        name: "Software Engineer",
        description: "Core developer",
      })
      expect(created.name).toBe("Software Engineer")
      expect(created.description).toBe("Core developer")
    })

    it("throws ConflictError when name already exists (case-insensitive)", async () => {
      await service.createDesignation({ name: "Software Engineer" })
      await expect(
        service.createDesignation({ name: "software engineer" })
      ).rejects.toThrow(ConflictError)
    })
  })

  describe("updateDesignation", () => {
    it("updates name and description", async () => {
      const created = await service.createDesignation({ name: "Lead" })
      const updated = await service.updateDesignation(created.id, {
        name: "Tech Lead",
        description: "Technical leader",
      })
      expect(updated.name).toBe("Tech Lead")
      expect(updated.description).toBe("Technical leader")
    })

    it("throws NotFoundError when designation does not exist", async () => {
      await expect(
        service.updateDesignation("missing-id", { name: "New Name" })
      ).rejects.toThrow(NotFoundError)
    })

    it("throws ConflictError when renaming to an existing name", async () => {
      await service.createDesignation({ name: "Intern" })
      const lead = await service.createDesignation({ name: "Lead" })
      await expect(
        service.updateDesignation(lead.id, { name: "intern" })
      ).rejects.toThrow(ConflictError)
    })
  })

  describe("getDesignation", () => {
    it("returns designation by id", async () => {
      const created = await service.createDesignation({ name: "QA Engineer" })
      const found = await service.getDesignation(created.id)
      expect(found.id).toBe(created.id)
    })

    it("throws NotFoundError when not found", async () => {
      await expect(service.getDesignation("missing")).rejects.toThrow(
        NotFoundError
      )
    })
  })

  describe("transferMembers", () => {
    it("transfers members to target designation", async () => {
      const target = await service.createDesignation({ name: "Senior QA" })
      const res = await service.transferMembers(["u1", "u2"], target.id)
      expect(res.transferredCount).toBe(2)
      expect(repo.activeMembersCount[target.id]).toBe(2)
    })

    it("throws NotFoundError if target designation does not exist", async () => {
      await expect(
        service.transferMembers(["u1"], "non-existent")
      ).rejects.toThrow(NotFoundError)
    })

    it("throws ConflictError if target designation is archived", async () => {
      const target = await service.createDesignation({ name: "Archived Role" })
      await service.archiveDesignation(target.id, {})
      await expect(service.transferMembers(["u1"], target.id)).rejects.toThrow(
        ConflictError
      )
    })
  })

  describe("archiveDesignation", () => {
    it("archives a designation with 0 members", async () => {
      const created = await service.createDesignation({ name: "Junior Intern" })
      const res = await service.archiveDesignation(created.id, {
        remark: "Consolidated",
      })
      expect(res.reassignedCount).toBe(0)
      const archived = await service.getDesignation(created.id)
      expect(archived.archivedAt).not.toBeNull()
      expect(archived.remark).toBe("Consolidated")
    })

    it("throws ConflictError if designation is already archived", async () => {
      const created = await service.createDesignation({ name: "Junior Intern" })
      await service.archiveDesignation(created.id, {})
      await expect(service.archiveDesignation(created.id, {})).rejects.toThrow(
        ConflictError
      )
    })

    it("throws ValidationError when active members exist without reassignTo", async () => {
      const created = await service.createDesignation({ name: "Dev" })
      repo.activeMembersCount[created.id] = 4
      await expect(service.archiveDesignation(created.id, {})).rejects.toThrow(
        ValidationError
      )
    })

    it("throws ValidationError when reassignTo is self", async () => {
      const created = await service.createDesignation({ name: "Dev" })
      repo.activeMembersCount[created.id] = 2
      await expect(
        service.archiveDesignation(created.id, { reassignTo: created.id })
      ).rejects.toThrow(ValidationError)
    })

    it("throws NotFoundError when reassignTo target does not exist", async () => {
      const created = await service.createDesignation({ name: "Dev" })
      repo.activeMembersCount[created.id] = 2
      await expect(
        service.archiveDesignation(created.id, { reassignTo: "missing-target" })
      ).rejects.toThrow(NotFoundError)
    })

    it("throws ConflictError when reassignTo target is archived", async () => {
      const source = await service.createDesignation({ name: "Dev" })
      const target = await service.createDesignation({ name: "Old Target" })
      await service.archiveDesignation(target.id, {})

      repo.activeMembersCount[source.id] = 2
      await expect(
        service.archiveDesignation(source.id, { reassignTo: target.id })
      ).rejects.toThrow(ConflictError)
    })

    it("reassigns active members and archives when valid reassignTo is provided", async () => {
      const source = await service.createDesignation({ name: "Dev" })
      const target = await service.createDesignation({ name: "Senior Dev" })
      repo.activeMembersCount[source.id] = 5

      const res = await service.archiveDesignation(source.id, {
        reassignTo: target.id,
        remark: "Promoted all",
      })

      expect(res.reassignedCount).toBe(5)
      expect(repo.activeMembersCount[source.id]).toBe(0)
      expect(repo.activeMembersCount[target.id]).toBe(5)
      const sourceRecord = await service.getDesignation(source.id)
      expect(sourceRecord.archivedAt).not.toBeNull()
    })
  })

  describe("unarchiveDesignation", () => {
    it("unarchives a designation successfully", async () => {
      const created = await service.createDesignation({ name: "Analyst" })
      await service.archiveDesignation(created.id, {})
      const restored = await service.unarchiveDesignation(created.id)
      expect(restored.archivedAt).toBeNull()
      expect(restored.remark).toBeNull()
    })

    it("throws ConflictError if an active designation with the same name already exists", async () => {
      const d1 = await service.createDesignation({ name: "Analyst" })
      await service.archiveDesignation(d1.id, {})

      repo.designations.push({
        id: "d2",
        departmentId: null,
        name: "analyst",
        description: null,
        createdAt: new Date(),
        updatedAt: null,
        archivedAt: null,
        remark: null,
      })

      await expect(service.unarchiveDesignation(d1.id)).rejects.toThrow(
        ConflictError
      )
    })
  })

  describe("deleteDesignation", () => {
    it("deletes a designation and returns the deleted document", async () => {
      const desig = await service.createDesignation({ name: "Architect" })

      const deleted = await service.deleteDesignation(desig.id)
      expect(deleted.id).toBe(desig.id)
      expect(deleted.name).toBe("Architect")
      expect(repo.designations).toHaveLength(0)
    })

    it("throws NotFoundError if designation does not exist", async () => {
      await expect(
        service.deleteDesignation("00000000-0000-4000-8000-0000000000ff")
      ).rejects.toThrow(NotFoundError)
    })

    it("throws ConflictError if members still belong to the designation", async () => {
      const desig = await service.createDesignation({ name: "Specialist" })
      repo.activeMembersCount[desig.id] = 2

      await expect(service.deleteDesignation(desig.id)).rejects.toThrow(
        ConflictError
      )
    })
  })
})
