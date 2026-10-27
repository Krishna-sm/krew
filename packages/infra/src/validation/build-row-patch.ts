import { deepEqual } from "./deep-equal"

/**
 * Column-level patch for row updates (drizzle `.set(patch)`).
 *
 * Compares each top-level key with deep equality. When a column changes,
 * includes the full `after` value — never a nested partial. Object and array
 * columns (json, arrays) are atomic: an internal change replaces the whole
 * column.
 */
export function buildRowPatch<T extends object>(
  before: T,
  after: T
): Partial<T> {
  const patch: Partial<T> = {}

  for (const key of Object.keys(after) as Array<keyof T>) {
    const beforeValue = before[key]
    const afterValue = after[key]

    if (deepEqual(beforeValue, afterValue)) continue

    patch[key] = afterValue
  }

  return patch
}
