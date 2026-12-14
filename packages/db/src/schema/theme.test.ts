import { eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createTestDatabase, type TestDatabase } from "../testing"
import { userCustomTheme, userThemePreference } from "./theme"
import { user } from "./user"

let testDb: TestDatabase

beforeAll(async () => {
  testDb = await createTestDatabase()
}, 30_000)

afterAll(async () => {
  await testDb.drop()
})

describe("user theme schema constraints", () => {
  it("supports multiple custom themes per user, enforces unique names per user, and validates RGB bounds", async () => {
    const [alice] = await testDb.db
      .insert(user)
      .values({
        name: "Alice Theme",
        email: "alice-theme@krew.app",
        phoneNumber: "+919900000101",
      })
      .returning()
    const [bob] = await testDb.db
      .insert(user)
      .values({
        name: "Bob Theme",
        email: "bob-theme@krew.app",
        phoneNumber: "+919900000102",
      })
      .returning()

    const [coral] = await testDb.db
      .insert(userCustomTheme)
      .values({
        userId: alice!.id,
        name: "Sunset Coral",
        r: 234,
        g: 88,
        b: 12,
        tone: "warm",
      })
      .returning()

    const [mint] = await testDb.db
      .insert(userCustomTheme)
      .values({
        userId: alice!.id,
        name: "Mint Fresh",
        r: 16,
        g: 185,
        b: 129,
        tone: "balanced",
      })
      .returning()

    expect(coral).toBeDefined()
    expect(mint).toBeDefined()

    // Case-insensitive duplicate name for same user fails
    await expect(
      testDb.db.insert(userCustomTheme).values({
        userId: alice!.id,
        name: "sunset coral",
        r: 200,
        g: 90,
        b: 40,
        tone: "warm",
      })
    ).rejects.toThrow()

    // Same name for a different user succeeds
    const [bobsCoral] = await testDb.db
      .insert(userCustomTheme)
      .values({
        userId: bob!.id,
        name: "Sunset Coral",
        r: 234,
        g: 88,
        b: 12,
        tone: "warm",
      })
      .returning()
    expect(bobsCoral).toBeDefined()

    // Out-of-bounds RGB rejected by SQL check constraints
    await expect(
      testDb.db.insert(userCustomTheme).values({
        userId: alice!.id,
        name: "Bad Channel",
        r: 256,
        g: 0,
        b: 0,
        tone: "vibrant",
      })
    ).rejects.toThrow()

    // Active custom theme sets null on delete; cascade removes user preferences
    await testDb.db.insert(userThemePreference).values({
      userId: alice!.id,
      mode: "dark",
      themeId: "custom",
      activeCustomThemeId: coral!.id,
    })

    await testDb.db
      .delete(userCustomTheme)
      .where(eq(userCustomTheme.id, coral!.id))

    const [pref] = await testDb.db
      .select()
      .from(userThemePreference)
      .where(eq(userThemePreference.userId, alice!.id))
    expect(pref?.activeCustomThemeId).toBeNull()
  })
})
