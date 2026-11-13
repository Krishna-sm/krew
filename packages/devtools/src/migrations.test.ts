import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { compareMigrations, readLocalMigrations } from "./migrations"

const local = [
  { tag: "0000_init", when: 100, hash: "a" },
  { tag: "0001_roles", when: 200, hash: "b" },
  { tag: "0002_designation", when: 300, hash: "c" },
]

describe("compareMigrations", () => {
  it("marks each repo migration applied or pending by its journal time", () => {
    expect(
      compareMigrations(local, [
        { createdAt: 100, hash: "a" },
        { createdAt: 200, hash: "b" },
      ])
    ).toEqual([
      { status: "applied", tag: "0000_init" },
      { status: "applied", tag: "0001_roles" },
      { status: "pending", tag: "0002_designation" },
    ])
  })

  it("flags a migration whose file changed after it was applied", () => {
    expect(
      compareMigrations(local.slice(0, 1), [{ createdAt: 100, hash: "edited" }])
    ).toEqual([{ status: "changed", tag: "0000_init" }])
  })

  it("lists rows the database has but the repo journal does not", () => {
    expect(compareMigrations([], [{ createdAt: 999, hash: "x" }])).toEqual([
      { status: "unknown", createdAt: 999 },
    ])
  })
})

describe("readLocalMigrations", () => {
  it("hashes each journal entry's sql file the way drizzle does", () => {
    const folder = mkdtempSync(join(tmpdir(), "krew-migrations-"))
    mkdirSync(join(folder, "meta"))
    writeFileSync(
      join(folder, "meta/_journal.json"),
      JSON.stringify({ entries: [{ tag: "0000_init", when: 100 }] })
    )
    writeFileSync(join(folder, "0000_init.sql"), "select 1;")

    expect(readLocalMigrations(folder)).toEqual([
      {
        tag: "0000_init",
        when: 100,
        hash: "354b7196c9ba5fb4b21cf615bb6ec4cd5c07503c34229feef033fc081a8c03f4",
      },
    ])
  })
})
