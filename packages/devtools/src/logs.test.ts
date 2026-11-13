import { describe, expect, it } from "vitest"

import { formatRecord, matchesFilter, parseLogLine } from "./logs"

const line = (record: object) => JSON.stringify(record)

const parsed = (record: object) => {
  const result = parseLogLine(line(record))
  if (!result) throw new Error(`fixture did not parse: ${line(record)}`)
  return result
}

describe("parseLogLine", () => {
  it("parses a pino line and keeps the raw line", () => {
    const raw = line({ level: 30, time: 0, service: "krew-api", msg: "hi" })
    expect(parseLogLine(raw)).toMatchObject({ level: 30, msg: "hi", line: raw })
  })

  it.each(["", "not json", line({ msg: "no level" })])("skips %j", (raw) => {
    expect(parseLogLine(raw)).toBeUndefined()
  })
})

describe("matchesFilter", () => {
  const record = parsed({
    level: 40,
    time: 0,
    service: "krew-api",
    msg: "Slow Query",
    path: "/roles",
  })

  it("keeps records at or above the level", () => {
    expect(matchesFilter(record, { minLevel: "warn", grep: undefined })).toBe(
      true
    )
    expect(matchesFilter(record, { minLevel: "error", grep: undefined })).toBe(
      false
    )
  })

  it("greps the whole line, case-insensitively", () => {
    expect(matchesFilter(record, { minLevel: "trace", grep: "/ROLES" })).toBe(
      true
    )
    expect(matchesFilter(record, { minLevel: "trace", grep: "users" })).toBe(
      false
    )
  })
})

describe("formatRecord", () => {
  it("prints time, level, service, message and extra fields", () => {
    const record = parsed({
      level: 30,
      time: new Date(2026, 0, 1, 9, 5, 7).getTime(),
      service: "krew-api",
      msg: "listening",
      port: 3001,
      pid: 1,
    })
    expect(formatRecord(record)).toBe(
      "09:05:07 INFO  krew-api listening port=3001"
    )
  })

  it("indents the error stack under the line", () => {
    const record = parsed({
      level: 50,
      time: new Date(2026, 0, 1, 0, 0, 0).getTime(),
      service: "krew-api",
      msg: "request failed",
      err: { stack: "Error: boom\n    at x" },
    })
    expect(formatRecord(record)).toBe(
      "00:00:00 ERROR krew-api request failed\n  Error: boom\n      at x"
    )
  })
})
