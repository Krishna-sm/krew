import { SpanStatusCode, trace, type Span } from "@opentelemetry/api"

import { DomainError } from "../errors/domain-error"

function recordError(span: Span, err: unknown) {
  const error = err instanceof Error ? err : new Error(String(err))
  span.recordException(error)
  span.setStatus({ code: SpanStatusCode.ERROR, message: error.message })
  span.setAttribute("error.type", error.name)
  if (err instanceof DomainError) span.setAttribute("error.code", err.code)
}

/** Tags the active span (the HTTP request span in the API). */
export function addTraceAttribute(key: string, value: string) {
  trace.getActiveSpan()?.setAttribute(key, value)
}

/**
 * Wraps every method of `target` in a span named `<serviceName>.<method>`,
 * nested under the active span (the HTTP request span in the API).
 */
export function traced<T extends object>(target: T, serviceName: string): T {
  const tracer = trace.getTracer(serviceName)

  return new Proxy(target, {
    get(obj, prop, receiver) {
      const value: unknown = Reflect.get(obj, prop, receiver)
      if (typeof value !== "function") return value

      return function (this: unknown, ...args: unknown[]) {
        return tracer.startActiveSpan(
          `${serviceName}.${String(prop)}`,
          (span) => {
            let result: unknown
            try {
              result = value.apply(this === receiver ? obj : this, args)
            } catch (err) {
              recordError(span, err)
              span.end()
              throw err
            }

            if (result instanceof Promise) {
              return result.then(
                (resolved: unknown) => {
                  span.end()
                  return resolved
                },
                (err: unknown) => {
                  recordError(span, err)
                  span.end()
                  throw err
                }
              )
            }

            span.end()
            return result
          }
        )
      }
    },
  })
}
