import type { InterpolationParams } from "./types"

export function resolvePath(
  obj: Record<string, unknown>,
  path: string[]
): unknown {
  let current: unknown = obj
  for (let i = 0; i < path.length; i++) {
    if (current == null || typeof current !== "object") {
      return undefined
    }
    const key = path[i]
    if (key == null) return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

export function interpolate(
  template: string,
  params?: InterpolationParams
): string {
  if (!params) return template
  return template.replace(/\{{1,2}(\w+)\}{1,2}/g, (match, paramName) => {
    if (Object.prototype.hasOwnProperty.call(params, paramName)) {
      return String(params[paramName])
    }
    return match
  })
}
