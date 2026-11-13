import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"

import { logs, metrics, trace } from "@opentelemetry/api"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { startO11y } from "./sdk"

let server: Server
let endpoint: string
let received: { path: string; body: string }[]

beforeEach(async () => {
  received = []
  server = createServer((req, res) => {
    let body = ""
    req.on("data", (chunk: Buffer) => (body += chunk.toString()))
    req.on("end", () => {
      received.push({ path: req.url ?? "", body })
      res.writeHead(200, { "content-type": "application/json" }).end("{}")
    })
  })
  await new Promise<void>((resolve) => server.listen(0, resolve))
  const { port } = server.address() as AddressInfo
  endpoint = `http://127.0.0.1:${port}`
})

afterEach(async () => {
  trace.disable()
  logs.disable()
  metrics.disable()
  await new Promise((resolve) => server.close(resolve))
})

const start = (samplingRate: number) =>
  startO11y({
    serviceName: "krew-test",
    serviceVersion: "9.9.9",
    otlpEndpoint: endpoint,
    samplingRate,
    logLevel: "info",
  })

const bodiesAt = (path: string) =>
  received.filter((r) => r.path === path).map((r) => r.body)

describe("startO11y", () => {
  it("exports traces, logs and metrics tagged with the service on shutdown", async () => {
    const o11y = start(1)
    trace.getTracer("test").startSpan("probe-span").end()
    o11y.logger.info({ probe: "yes" }, "probe-log")
    metrics.getMeter("test").createCounter("probe_counter").add(1)

    await o11y.shutdown()

    for (const path of ["/v1/traces", "/v1/logs", "/v1/metrics"]) {
      const bodies = bodiesAt(path).join("")
      expect(bodies, path).toContain("krew-test")
      expect(bodies, path).toContain("9.9.9")
    }
    expect(bodiesAt("/v1/traces").join("")).toContain("probe-span")
    expect(bodiesAt("/v1/logs").join("")).toContain("probe-log")
    expect(bodiesAt("/v1/metrics").join("")).toContain("probe_counter")
  })

  it("starts no exporter and records no spans without an endpoint", async () => {
    const o11y = startO11y({
      serviceName: "krew-test",
      serviceVersion: "9.9.9",
      otlpEndpoint: undefined,
      samplingRate: 1,
      logLevel: "info",
    })
    const span = trace.getTracer("test").startSpan("local-span")
    o11y.logger.info("local-log")
    span.end()

    await o11y.shutdown()

    expect(span.isRecording()).toBe(false)
    expect(received).toEqual([])
  })

  it("exports no spans when the sampling rate is 0", async () => {
    const o11y = start(0)
    trace.getTracer("test").startSpan("dropped-span").end()

    await o11y.shutdown()

    expect(bodiesAt("/v1/traces").join("")).not.toContain("dropped-span")
  })
})
