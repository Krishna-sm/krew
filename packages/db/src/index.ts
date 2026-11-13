import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema"

export interface PoolOptions {
  max: number
  prepare: boolean
}

export const serverlessPool: PoolOptions = { max: 1, prepare: false }

export function createDb(connectionString: string, pool?: PoolOptions) {
  const client = postgres(connectionString, pool)
  return drizzle(client, { schema })
}

export type Database = ReturnType<typeof createDb>
export * from "./schema"
