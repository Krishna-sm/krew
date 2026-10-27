/**
 * Deep equality for row-patch diffs. Dates compare by epoch ms; plain objects
 * and arrays compare structurally by key / index. Object key order is ignored;
 * array element order is significant.
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true

  if (
    typeof a === "string" &&
    typeof b === "string" &&
    numericStringsEqual(a, b)
  ) {
    return true
  }

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime()
  }

  if (a instanceof Date || b instanceof Date) {
    return false
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((value, index) => deepEqual(value, b[index]))
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    return false
  }

  if (
    a !== null &&
    b !== null &&
    typeof a === "object" &&
    typeof b === "object"
  ) {
    const keysA = Object.keys(a)
    const keysB = Object.keys(b)
    if (keysA.length !== keysB.length) return false

    const recordB = b as Record<string, unknown>
    return keysA.every((key) => {
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false
      return deepEqual((a as Record<string, unknown>)[key], recordB[key])
    })
  }

  return false
}

function numericStringsEqual(a: string, b: string): boolean {
  if (a === b) return true
  if (a.trim() === "" || b.trim() === "") return false
  const na = Number(a)
  const nb = Number(b)
  return Number.isFinite(na) && Number.isFinite(nb) && na === nb
}
