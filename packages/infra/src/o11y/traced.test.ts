import { SpanStatusCode, trace } from "@opentelemetry/api"
import {
  InMemorySpanExporter,
  SimpleSpanProcessor,
  TracerProvider,
} from "@opentelemetry/sdk-trace"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { NotFoundError } from "../errors"
import { traced } from "./traced"

const exporter = new InMemorySpanExporter()

beforeAll(() => {
  trace.setGlobalTracerProvider(
    new TracerProvider({
      spanProcessors: [new SimpleSpanProcessor({ exporter })],
    })
  )
})

afterAll(() => {
  trace.disable()
})

beforeEach(() => {
  exporter.reset()
})

const service = traced(
  {
    prefix: "id-",
    sync(id: string) {
      return `${this.prefix}${id}`
    },
    async load(id: string) {
      return { id }
    },
    async missing(id: string): Promise<never> {
      throw new NotFoundError("USER_NOT_FOUND", "no user", { id })
    },
  },
  "UserService"
)

const spans = () => exporter.getFinishedSpans()

describe("traced", () => {
  it("spans a sync method and keeps `this`", () => {
    expect(service.sync("1")).toBe("id-1")
    expect(spans().map((s) => s.name)).toEqual(["UserService.sync"])
  })

  it("ends the span once an async method resolves", async () => {
    expect(await service.load("2")).toEqual({ id: "2" })
    expect(spans()[0]?.name).toBe("UserService.load")
    expect(spans()[0]?.status.code).not.toBe(SpanStatusCode.ERROR)
  })

  it("records a rejected domain error with its code and rethrows it", async () => {
    await expect(service.missing("3")).rejects.toBeInstanceOf(NotFoundError)

    const [span] = spans()
    expect(span?.status.code).toBe(SpanStatusCode.ERROR)
    expect(span?.attributes["error.code"]).toBe("USER_NOT_FOUND")
    expect(span?.events.map((e) => e.name)).toContain("exception")
  })

  it("passes non-function properties through", () => {
    expect(service.prefix).toBe("id-")
    expect(spans()).toHaveLength(0)
  })
})
