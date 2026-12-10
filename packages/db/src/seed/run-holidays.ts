import { createDbEnv } from "@krew/env/db"

import { createDb } from "../index"
import { seedHolidays } from "./holidays"

const env = createDbEnv(process.env)
const db = createDb(env.DATABASE_URL)

try {
  const { calendar } = await seedHolidays(db)
  console.log(`Seeded holiday calendar: ${calendar.name} (${calendar.year})`)
} finally {
  await db.$client.end()
}
