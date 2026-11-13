import { ConflictError, ValidationError } from "@krew/infra/errors"
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { ROLE_IDS } from "../schema/role"
import { user } from "../schema/user"
import { createTestDatabase, type TestDatabase } from "../testing"
import {
  DEFAULT_SUPER_ADMIN,
  seedSuperAdmin,
  superAdminFromEnv,
} from "./super-admin"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

beforeEach(async () => {
  await testDb.db.delete(user)
})

const superAdmins = () =>
  testDb.db.select().from(user).where(eq(user.roleId, ROLE_IDS.superAdmin))

describe("superAdminFromEnv", () => {
  it("defaults to the krew owner, stored as E.164", () => {
    expect(superAdminFromEnv({})).toEqual({
      name: "Super Admin",
      email: "krishna.web18@gmail.com",
      phoneNumber: "+919988776655",
    })
  })

  it("takes overrides and lowercases the email", () => {
    expect(
      superAdminFromEnv({
        SEED_SUPER_ADMIN_NAME: "Owner",
        SEED_SUPER_ADMIN_EMAIL: "Owner@Krew.App",
        SEED_SUPER_ADMIN_PHONE: "+14155552671",
      })
    ).toEqual({
      name: "Owner",
      email: "owner@krew.app",
      phoneNumber: "+14155552671",
    })
  })
})

describe("seedSuperAdmin", () => {
  it("creates the super admin with unverified phone and email", async () => {
    expect(await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)).toBe("created")

    const rows = await superAdmins()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      ...DEFAULT_SUPER_ADMIN,
      roleId: ROLE_IDS.superAdmin,
      emailVerified: false,
      phoneNumberVerified: false,
    })
  })

  it("is safe to rerun: one row, name and email refreshed, verification kept", async () => {
    await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
    await testDb.db
      .update(user)
      .set({ phoneNumberVerified: true })
      .where(eq(user.phoneNumber, DEFAULT_SUPER_ADMIN.phoneNumber))

    expect(
      await seedSuperAdmin(testDb.db, {
        ...DEFAULT_SUPER_ADMIN,
        name: "Krishna",
      })
    ).toBe("refreshed")

    const rows = await superAdmins()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      name: "Krishna",
      phoneNumberVerified: true,
    })
  })

  it("refuses a second super admin with a different phone", async () => {
    await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)

    const second = seedSuperAdmin(testDb.db, {
      name: "Other",
      email: "other@krew.app",
      phoneNumber: "+919876543210",
    })

    await expect(second).rejects.toBeInstanceOf(ConflictError)
    await expect(second).rejects.toMatchObject({ code: "SUPER_ADMIN_EXISTS" })
    expect(await superAdmins()).toHaveLength(1)
  })

  it("refuses to take over an existing user's phone or email", async () => {
    await testDb.db.insert(user).values({
      name: "Employee",
      email: "employee@krew.app",
      phoneNumber: DEFAULT_SUPER_ADMIN.phoneNumber,
    })

    await expect(
      seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)
    ).rejects.toMatchObject({ code: "SUPER_ADMIN_IDENTIFIER_TAKEN" })
    expect(await superAdmins()).toHaveLength(0)
  })

  it("rejects a phone that is not E.164", async () => {
    await expect(
      seedSuperAdmin(testDb.db, {
        ...DEFAULT_SUPER_ADMIN,
        phoneNumber: "9988776655",
      })
    ).rejects.toBeInstanceOf(ValidationError)
  })
})

describe("user table", () => {
  it("allows only one super admin even when written around the seed", async () => {
    await seedSuperAdmin(testDb.db, DEFAULT_SUPER_ADMIN)

    await expect(
      testDb.db.insert(user).values({
        name: "Second",
        email: "second@krew.app",
        phoneNumber: "+919876543210",
        roleId: ROLE_IDS.superAdmin,
      })
    ).rejects.toMatchObject({
      cause: expect.objectContaining({
        code: "23505",
        constraint_name: "user_single_super_admin",
      }),
    })
  })

  it("allows many users with other roles, and a new user is an employee", async () => {
    await testDb.db.insert(user).values([
      { name: "A", email: "a@krew.app", phoneNumber: "+919876543210" },
      { name: "B", email: "b@krew.app", phoneNumber: "+919876543211" },
    ])
    const rows = await testDb.db.select().from(user)
    expect(rows.map((row) => row.roleId)).toEqual([
      ROLE_IDS.employee,
      ROLE_IDS.employee,
    ])
  })
})
