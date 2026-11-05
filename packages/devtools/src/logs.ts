import { z } from "zod"

export const LEVEL_NAMES = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
  "fatal",
] as const

type LevelName = (typeof LEVEL_NAMES)[number]

const levelNumber = (name: LevelName) => (LEVEL_NAMES.indexOf(name) + 1) * 10

const levelName = (level: number) => LEVEL_NAMES[level / 10 - 1] ?? "level"

const logRecord = z.looseObject({
  level: z.number(),
  time: z.number(),
  service: z.string().default("unknown"),
  msg: z.string().optional(),
  err: z.looseObject({ stack: z.string().optional() }).optional(),
})

export type LogRecord = z.infer<typeof logRecord> & { line: string }

export const parseLogLine = (line: string): LogRecord | undefined => {
  if (!line.trim()) return undefined
  let json: unknown
  try {
    json = JSON.parse(line)
  } catch {
    return undefined
  }
  const parsed = logRecord.safeParse(json)
  return parsed.success ? { ...parsed.data, line } : undefined
}

interface LogFilter {
  minLevel: LevelName
  grep: string | undefined
}

export const matchesFilter = (record: LogRecord, filter: LogFilter) =>
  record.level >= levelNumber(filter.minLevel) &&
  (!filter.grep ||
    record.line.toLowerCase().includes(filter.grep.toLowerCase()))

const OMITTED = new Set([
  "level",
  "time",
  "service",
  "msg",
  "err",
  "line",
  "pid",
  "hostname",
])

export const formatRecord = (record: LogRecord) => {
  const time = new Date(record.time).toTimeString().slice(0, 8)
  const fields = Object.entries(record)
    .filter(([key]) => !OMITTED.has(key))
    .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
  const head = [
    time,
    levelName(record.level).toUpperCase().padEnd(5),
    record.service,
    record.msg ?? "",
    ...fields,
  ]
    .filter(Boolean)
    .join(" ")
  const stack = record.err?.stack
  return stack ? `${head}\n  ${stack.split("\n").join("\n  ")}` : head
}
