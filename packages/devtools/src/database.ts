import postgres from "postgres"
import { z } from "zod"

import type { AppliedMigration } from "./migrations"

const appliedRow = z.object({ hash: z.string(), created_at: z.coerce.number() })
const tableRow = z.object({ table: z.string(), rows: z.coerce.number() })

// postgres.js sends a query with no parameters over the simple protocol, which runs
// "commit; delete ..." as two statements. simple: false forces the extended protocol,
// where Postgres rejects more than one statement. The option is read at runtime but
// missing from its types: https://github.com/porsager/postgres/blob/v3.4.9/src/index.js#L124
const singleStatement = { prepare: false, simple: false }

export const openDatabase = (url: string) => {
  const sql = postgres(url, { max: 1, connect_timeout: 10, onnotice: () => {} })

  return {
    async appliedMigrations(): Promise<AppliedMigration[]> {
      const [table] =
        await sql`select to_regclass('drizzle.__drizzle_migrations') as name`
      if (!table?.name) return []
      const rows =
        await sql`select hash, created_at from drizzle.__drizzle_migrations order by created_at`
      return rows.map((row) => {
        const { hash, created_at } = appliedRow.parse(row)
        return { hash, createdAt: created_at }
      })
    },

    async tableRowCounts() {
      const tables = await sql`
        select table_name from information_schema.tables
        where table_schema = 'public' and table_type = 'BASE TABLE'
        order by table_name`
      return Promise.all(
        tables.map(async ({ table_name }) => {
          const [row] =
            await sql`select ${table_name}::text as table, count(*) as rows from ${sql(String(table_name))}`
          return tableRow.parse(row)
        })
      )
    },

    readOnlyQuery: (query: string) =>
      sql.begin("read only", async (tx) => {
        await tx`set local statement_timeout = '15s'`
        return [...(await tx.unsafe(query, [], singleStatement))]
      }),

    close: () => sql.end(),
  }
}
