import { fileURLToPath } from "node:url"

import { createDbEnv } from "@krew/env/db"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

import { createDb, type Database } from "./index"

const migrationsFolder = fileURLToPath(
  new URL("../migrations", import.meta.url)
)

export interface TestDatabase {
  db: Database
  drop: () => Promise<void>
}

export async function createTestDatabase(): Promise<TestDatabase> {
  const serverUrl = new URL(createDbEnv(process.env).DATABASE_URL)
  const name = `krew_test_${crypto.randomUUID().replaceAll("-", "")}`
  const admin = postgres(serverUrl.href, { max: 1, onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE "${name}"`)

  const testUrl = new URL(serverUrl)
  testUrl.pathname = `/${name}`
  const db = createDb(testUrl.href)
  await migrate(db, { migrationsFolder })

  return {
    db,
    drop: async () => {
      await db.$client.end()
      await admin.unsafe(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`)
      await admin.end()
    },
  }
}
