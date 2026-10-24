import { getTracer } from "@krew/infra"
import { Hono } from "hono"

export const healthRoute = new Hono().get("/health", (c) => {
  const tracer = getTracer("krew-api")
  return tracer.startActiveSpan("health_check", (span) => {
    span.setAttribute("app.component", "health")
    span.end()
    return c.json({
      status: "ok",
      timestamp: new Date().toISOString(),
    })
  })
})
