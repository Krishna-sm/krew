import type {
  CreateCustomThemeOutput,
  CustomThemeRecord,
  UserThemePreference,
} from "@krew/contracts-theme"
import type { Database } from "@krew/db"
import { userCustomTheme, userThemePreference } from "@krew/db/schema"
import {
  CUSTOM_THEME_ID,
  CUSTOM_THEME_TONES,
  type CustomThemeTone,
  DEFAULT_THEME_ID,
  THEME_PREFERENCES,
  THEME_REGISTRY,
  type ThemePreference,
} from "@krew/ui-shared/themes"
import { and, asc, eq, isNull, ne, sql } from "drizzle-orm"

import type { IThemeRepository } from "./theme-repository"

function toTone(value: string): CustomThemeTone {
  return CUSTOM_THEME_TONES.find((item) => item === value) ?? "balanced"
}

function toPreference(value: string): ThemePreference {
  return THEME_PREFERENCES.find((item) => item === value) ?? "system"
}

function toThemeId(value: string): string {
  return value === CUSTOM_THEME_ID || THEME_REGISTRY.has(value)
    ? value
    : DEFAULT_THEME_ID
}

function mapCustomThemeRow(
  row: typeof userCustomTheme.$inferSelect
): CustomThemeRecord {
  return {
    id: row.id,
    name: row.name,
    r: row.r,
    g: row.g,
    b: row.b,
    tone: toTone(row.tone),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function mapPreferenceRow(
  row: typeof userThemePreference.$inferSelect
): UserThemePreference {
  return {
    mode: toPreference(row.mode),
    themeId: toThemeId(row.themeId),
    activeCustomThemeId: row.activeCustomThemeId,
  }
}

export class DrizzleThemeRepository implements IThemeRepository {
  constructor(private readonly db: Database) {}

  async findPreferenceByUserId(
    userId: string
  ): Promise<UserThemePreference | null> {
    const [row] = await this.db
      .select()
      .from(userThemePreference)
      .where(eq(userThemePreference.userId, userId))
      .limit(1)

    return row ? mapPreferenceRow(row) : null
  }

  async upsertPreference(
    userId: string,
    data: UserThemePreference
  ): Promise<UserThemePreference> {
    const [row] = await this.db
      .insert(userThemePreference)
      .values({
        userId,
        mode: data.mode,
        themeId: data.themeId,
        activeCustomThemeId: data.activeCustomThemeId,
      })
      .onConflictDoUpdate({
        target: userThemePreference.userId,
        set: {
          mode: data.mode,
          themeId: data.themeId,
          activeCustomThemeId: data.activeCustomThemeId,
          updatedAt: new Date(),
        },
      })
      .returning()

    return mapPreferenceRow(row!)
  }

  async listCustomThemesByUserId(userId: string): Promise<CustomThemeRecord[]> {
    const rows = await this.db
      .select()
      .from(userCustomTheme)
      .where(eq(userCustomTheme.userId, userId))
      .orderBy(asc(userCustomTheme.createdAt))

    return rows.map(mapCustomThemeRow)
  }

  async findCustomThemeById(
    userId: string,
    id: string
  ): Promise<CustomThemeRecord | null> {
    const [row] = await this.db
      .select()
      .from(userCustomTheme)
      .where(
        and(eq(userCustomTheme.id, id), eq(userCustomTheme.userId, userId))
      )
      .limit(1)

    return row ? mapCustomThemeRow(row) : null
  }

  async findCustomThemeByName(
    userId: string,
    name: string,
    excludeId?: string
  ): Promise<CustomThemeRecord | null> {
    const conditions = [
      eq(userCustomTheme.userId, userId),
      eq(sql`lower(${userCustomTheme.name})`, name.trim().toLowerCase()),
    ]
    if (excludeId) {
      conditions.push(ne(userCustomTheme.id, excludeId))
    }

    const [row] = await this.db
      .select()
      .from(userCustomTheme)
      .where(and(...conditions))
      .limit(1)

    return row ? mapCustomThemeRow(row) : null
  }

  async createCustomTheme(
    userId: string,
    data: CreateCustomThemeOutput
  ): Promise<CustomThemeRecord> {
    const [row] = await this.db
      .insert(userCustomTheme)
      .values({
        userId,
        name: data.name,
        r: data.r,
        g: data.g,
        b: data.b,
        tone: data.tone,
      })
      .returning()

    return mapCustomThemeRow(row!)
  }

  async updateCustomTheme(
    userId: string,
    id: string,
    patch: Partial<CreateCustomThemeOutput>
  ): Promise<CustomThemeRecord> {
    const [row] = await this.db
      .update(userCustomTheme)
      .set({
        ...patch,
        updatedAt: new Date(),
      })
      .where(
        and(eq(userCustomTheme.id, id), eq(userCustomTheme.userId, userId))
      )
      .returning()

    return mapCustomThemeRow(row!)
  }

  async deleteCustomThemeAndResetIfActive(
    userId: string,
    id: string,
    fallbackThemeId: string
  ): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const deleted = await tx
        .delete(userCustomTheme)
        .where(
          and(eq(userCustomTheme.id, id), eq(userCustomTheme.userId, userId))
        )
        .returning({ id: userCustomTheme.id })

      if (deleted.length === 0) {
        return false
      }

      await tx
        .update(userThemePreference)
        .set({
          themeId: fallbackThemeId,
          activeCustomThemeId: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(userThemePreference.userId, userId),
            eq(userThemePreference.themeId, CUSTOM_THEME_ID),
            isNull(userThemePreference.activeCustomThemeId)
          )
        )

      return true
    })
  }
}
