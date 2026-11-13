import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { logs, SeverityNumber } from "@opentelemetry/api"
import {
  InMemoryLogRecordExporter,
  LoggerProvider,
  SimpleLogRecordProcessor,
} from "@opentelemetry/sdk-logs"
import { afterEach, describe, expect, it } from "vitest"

import { createLogger } from "./logger"

afterEach(() => logs.disable())

const capture = () => {
  const exporter = new InMemoryLogRecordExporter()
  logs.setGlobalLoggerProvider(
    new LoggerProvider({
      processors: [new SimpleLogRecordProcessor({ exporter })],
    })
  )
  return exporter
}

describe("createLogger", () => {
  it("emits each pino record as an OTel log with severity, body and attributes", () => {
    const exporter = capture()

    createLogger("krew-test", "info").warn({ userId: "u1" }, "slow request")

    const [record] = exporter.getFinishedLogRecords()
    expect(record?.severityNumber).toBe(SeverityNumber.WARN)
    expect(record?.severityText).toBe("WARN")
    expect(record?.body).toBe("slow request")
    expect(record?.attributes).toMatchObject({
      userId: "u1",
      service: "krew-test",
    })
    expect(record?.attributes).not.toHaveProperty("pid")
  })

  it("drops records below the configured level", () => {
    const exporter = capture()

    createLogger("krew-test", "warn").info("ignored")

    expect(exporter.getFinishedLogRecords()).toHaveLength(0)
  })

  it("appends each record as a JSON line to <logDir>/<service>.ndjson", () => {
    const logDir = join(mkdtempSync(join(tmpdir(), "krew-logs-")), "nested")

    const logger = createLogger("krew-test", "info", logDir)
    logger.info({ userId: "u1" }, "first")
    logger.error("second")

    const lines = readFileSync(join(logDir, "krew-test.ndjson"), "utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line))
    expect(lines).toMatchObject([
      { level: 30, msg: "first", userId: "u1", service: "krew-test" },
      { level: 50, msg: "second" },
    ])
  })
})
