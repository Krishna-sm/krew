import { eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestDatabase, type TestDatabase } from "../testing"
import { ROLE_IDS } from "./role"
import { user } from "./user"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

describe("user reporting tree constraints", () => {
  it("allows a valid manager_id chain and clears it via onDelete set null when manager is deleted", async () => {
    const [root] = await testDb.db
      .insert(user)
      .values({
        name: "Root Admin",
        email: "root-tree@example.com",
        phoneNumber: "+919000000001",
        roleId: ROLE_IDS.superAdmin,
      })
      .returning()

    const [lead] = await testDb.db
      .insert(user)
      .values({
        name: "Lead Employee",
        email: "lead-tree@example.com",
        phoneNumber: "+919000000002",
        roleId: ROLE_IDS.employee,
        managerId: root!.id,
      })
      .returning()

    const [member] = await testDb.db
      .insert(user)
      .values({
        name: "Member Employee",
        email: "member-tree@example.com",
        phoneNumber: "+919000000003",
        roleId: ROLE_IDS.employee,
        managerId: lead!.id,
      })
      .returning()

    expect(lead?.managerId).toBe(root!.id)
    expect(member?.managerId).toBe(lead!.id)

    await testDb.db.delete(user).where(eq(user.id, lead!.id))

    const [updatedMember] = await testDb.db
      .select({ managerId: user.managerId })
      .from(user)
      .where(eq(user.id, member!.id))

    expect(updatedMember?.managerId).toBeNull()
  })

  it("rejects self-referencing manager_id via user_no_self_manager check constraint", async () => {
    const [emp] = await testDb.db
      .insert(user)
      .values({
        name: "Self Check Employee",
        email: "self-check@example.com",
        phoneNumber: "+919000000004",
        roleId: ROLE_IDS.employee,
      })
      .returning()

    await expect(
      testDb.db
        .update(user)
        .set({ managerId: emp!.id })
        .where(eq(user.id, emp!.id))
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23514",
        constraint_name: "user_no_self_manager",
      }),
    })
  })
})
