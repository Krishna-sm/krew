import { asc, eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestDatabase, type TestDatabase } from "../testing"
import { department } from "./department"
import { designation, DESIGNATION_IDS } from "./designation"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

describe("seeded designations", () => {
  it("creates the 7 default designations at their fixed IDs", async () => {
    const rows = await testDb.db
      .select({ id: designation.id, name: designation.name })
      .from(designation)
      .orderBy(asc(designation.id))

    expect(rows).toEqual([
      { id: DESIGNATION_IDS.intern, name: "Intern" },
      { id: DESIGNATION_IDS.associate, name: "Associate" },
      { id: DESIGNATION_IDS.engineer, name: "Engineer" },
      { id: DESIGNATION_IDS.seniorEngineer, name: "Senior Engineer" },
      { id: DESIGNATION_IDS.lead, name: "Lead" },
      { id: DESIGNATION_IDS.manager, name: "Manager" },
      { id: DESIGNATION_IDS.head, name: "Head" },
    ])
  })
})

describe("designation table constraints", () => {
  it("enforces case-insensitive uniqueness on lower(name) within the same department", async () => {
    const [dept] = await testDb.db
      .insert(department)
      .values({
        name: "Engineering",
        code: "ENG",
        slug: "engineering",
      })
      .returning()

    expect(dept).toBeDefined()

    await testDb.db.insert(designation).values({
      name: "Software Engineer",
      departmentId: dept!.id,
    })

    await expect(
      testDb.db.insert(designation).values({
        name: "software engineer",
        departmentId: dept!.id,
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "designation_department_name_idx",
      }),
    })
  })

  it("allows identical designation names across different departments", async () => {
    const [dept2] = await testDb.db
      .insert(department)
      .values({
        name: "Quality Assurance",
        code: "QA",
        slug: "qa",
      })
      .returning()

    expect(dept2).toBeDefined()

    const [inserted] = await testDb.db
      .insert(designation)
      .values({
        name: "Software Engineer",
        departmentId: dept2!.id,
      })
      .returning()

    expect(inserted).toBeDefined()
    expect(inserted?.name).toBe("Software Engineer")
  })

  it("allows inserting a new distinct designation", async () => {
    const [inserted] = await testDb.db
      .insert(designation)
      .values({
        name: "VP of Product",
        description: "Oversees product strategy",
      })
      .returning()

    expect(inserted).toBeDefined()
    expect(inserted?.name).toBe("VP of Product")

    if (inserted?.id) {
      await testDb.db.delete(designation).where(eq(designation.id, inserted.id))
    }
  })
})
