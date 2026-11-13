import { createDbEnv } from "@krew/env/db"

import { createDb } from "../index"
import { seedSuperAdmin, superAdminFromEnv } from "./super-admin"

const db = createDb(createDbEnv(process.env).DATABASE_URL)
const admin = superAdminFromEnv(process.env)

try {
  const outcome = await seedSuperAdmin(db, admin)
  console.log(`super_admin ${outcome}: ${admin.phoneNumber} (${admin.email})`)
} finally {
  await db.$client.end()
}
