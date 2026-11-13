import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { z } from "zod"

export interface LocalMigration {
  tag: string
  when: number
  hash: string
}

export interface AppliedMigration {
  createdAt: number
  hash: string
}

export type MigrationStatus =
  | { status: "applied"; tag: string }
  | { status: "pending"; tag: string }
  | { status: "changed"; tag: string }
  | { status: "unknown"; createdAt: number }

const journal = z.object({
  entries: z.array(z.object({ tag: z.string(), when: z.number() })),
})

export const readLocalMigrations = (folder: string): LocalMigration[] =>
  journal
    .parse(JSON.parse(readFileSync(join(folder, "meta/_journal.json"), "utf8")))
    .entries.map(({ tag, when }) => ({
      tag,
      when,
      hash: createHash("sha256")
        .update(readFileSync(join(folder, `${tag}.sql`), "utf8"))
        .digest("hex"),
    }))

export const compareMigrations = (
  local: LocalMigration[],
  applied: AppliedMigration[]
): MigrationStatus[] => {
  const appliedByTime = new Map(applied.map((row) => [row.createdAt, row]))
  const localTimes = new Set(local.map(({ when }) => when))
  return [
    ...local.map(({ tag, when, hash }): MigrationStatus => {
      const row = appliedByTime.get(when)
      if (!row) return { status: "pending", tag }
      return row.hash === hash
        ? { status: "applied", tag }
        : { status: "changed", tag }
    }),
    ...applied
      .filter(({ createdAt }) => !localTimes.has(createdAt))
      .map(({ createdAt }): MigrationStatus => ({
        status: "unknown",
        createdAt,
      })),
  ]
}

export const describeStatus = (entry: MigrationStatus) => {
  switch (entry.status) {
    case "applied":
      return `applied  ${entry.tag}`
    case "pending":
      return `PENDING  ${entry.tag} (in the repo, not in this database)`
    case "changed":
      return `CHANGED  ${entry.tag} (the .sql file was edited after this database applied it)`
    case "unknown":
      return `UNKNOWN  created_at=${entry.createdAt} (applied here, missing from the repo journal)`
    default: {
      const unreachable: never = entry
      return unreachable
    }
  }
}
