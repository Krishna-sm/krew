export const namespaces = [
  "common",
  "auth",
  "department",
  "designation",
  "employee",
  "holiday",
  "punch",
  "role",
] as const

export type Namespace = (typeof namespaces)[number]

export function isSupportedNamespace(value: unknown): value is Namespace {
  return typeof value === "string" && namespaces.includes(value as Namespace)
}
