import { join } from "node:path"
import { parseArgs } from "node:util"

import { openDatabase } from "../database"
import {
  compareMigrations,
  describeStatus,
  readLocalMigrations,
} from "../migrations"
import { confirmProd, parseTarget, resolveTargetUrl } from "../target"

const { values } = parseArgs({
  options: {
    target: { type: "string", short: "t" },
    yes: { type: "boolean", short: "y", default: false },
  },
})

const target = parseTarget(values.target)
const { url, label } = resolveTargetUrl(target, process.env)
await confirmProd(target, label, values.yes)

const db = openDatabase(url)
try {
  const statuses = compareMigrations(
    readLocalMigrations(join(import.meta.dirname, "../../../db/migrations")),
    await db.appliedMigrations()
  )
  console.log(`database: ${label}\n\nmigrations:`)
  statuses.forEach((entry) => console.log(`  ${describeStatus(entry)}`))
  console.log("\ntables (rows):")
  for (const { table, rows } of await db.tableRowCounts()) {
    console.log(`  ${table.padEnd(32)} ${rows}`)
  }
  if (statuses.some(({ status }) => status !== "applied")) process.exitCode = 1
} finally {
  await db.close()
}
