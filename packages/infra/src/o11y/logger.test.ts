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
})
