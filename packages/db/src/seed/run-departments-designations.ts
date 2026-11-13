import { createDbEnv } from "@krew/env/db"

import { createDb } from "../index"
import { seedDepartmentsAndDesignations } from "./departments-designations"

const env = createDbEnv(process.env)
const db = createDb(env.DATABASE_URL)

try {
  const result = await seedDepartmentsAndDesignations(db)
  console.log(
    `✅ Seeded ${result.departmentsCreated} new departments (total: ${result.departmentsTotal})`
  )
  console.log(
    `✅ Seeded ${result.designationsCreated} new designations (total: ${result.designationsTotal})`
  )
} finally {
  await db.$client.end()
}
