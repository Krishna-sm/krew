import { ConflictError, ValidationError } from "@krew/infra/errors"
import { isValidE164 } from "@krew/infra/phoneNumber"
import { eq, or } from "drizzle-orm"

import type { Database } from "../index"
import { ROLE_IDS } from "../schema/role"
import { user } from "../schema/user"

export interface SuperAdmin {
  name: string
  email: string
  phoneNumber: string
}

export const DEFAULT_SUPER_ADMIN: SuperAdmin = {
  name: "Super Admin",
  email: "krishna.web18@gmail.com",
  phoneNumber: "+919988776655",
}

export const superAdminFromEnv = (
  env: Record<string, string | undefined>
): SuperAdmin => ({
  name: env.SEED_SUPER_ADMIN_NAME || DEFAULT_SUPER_ADMIN.name,
  email: (
    env.SEED_SUPER_ADMIN_EMAIL || DEFAULT_SUPER_ADMIN.email
  ).toLowerCase(),
  phoneNumber: env.SEED_SUPER_ADMIN_PHONE || DEFAULT_SUPER_ADMIN.phoneNumber,
})

type SeedOutcome = "created" | "refreshed"

export async function seedSuperAdmin(
  db: Database,
  admin: SuperAdmin
): Promise<SeedOutcome> {
  if (!isValidE164(admin.phoneNumber)) {
    throw new ValidationError(
      "SUPER_ADMIN_PHONE_INVALID",
      `Super admin phone must be E.164 (e.g. +919988776655), got ${admin.phoneNumber}`
    )
  }

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: user.id, phoneNumber: user.phoneNumber })
      .from(user)
      .where(eq(user.roleId, ROLE_IDS.superAdmin))
      .limit(1)

    if (existing) {
      if (existing.phoneNumber !== admin.phoneNumber) {
        throw new ConflictError(
          "SUPER_ADMIN_EXISTS",
          `A super admin already exists with phone ${existing.phoneNumber}; only one is allowed`,
          { userId: existing.id }
        )
      }
      await tx
        .update(user)
        .set({ name: admin.name, email: admin.email })
        .where(eq(user.id, existing.id))
      return "refreshed"
    }

    const [taken] = await tx
      .select({ id: user.id })
      .from(user)
      .where(
        or(eq(user.phoneNumber, admin.phoneNumber), eq(user.email, admin.email))
      )
      .limit(1)

    if (taken) {
      throw new ConflictError(
        "SUPER_ADMIN_IDENTIFIER_TAKEN",
        `User ${taken.id} already uses ${admin.phoneNumber} or ${admin.email}`,
        { userId: taken.id }
      )
    }

    await tx.insert(user).values({ ...admin, roleId: ROLE_IDS.superAdmin })
    return "created"
  })
}
