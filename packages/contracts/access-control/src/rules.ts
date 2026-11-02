import {
  type Action,
  ACTIONS,
  type Resource,
  RESOURCES,
  type RuleSet,
  ruleSetSchema,
  type Scope,
} from "./vocabulary"

export function scopesOf<R extends Resource>(
  rules: RuleSet,
  resource: R,
  action: Action<R>
): readonly Scope[] {
  const resourceRules: Partial<Record<Action<R>, readonly Scope[]>> =
    rules[resource] ?? {}
  return resourceRules[action] ?? []
}

export const GRANT_ALL: RuleSet = ruleSetSchema.parse(
  Object.fromEntries(
    RESOURCES.map((resource) => [
      resource,
      Object.fromEntries(ACTIONS[resource].map((action) => [action, ["all"]])),
    ])
  )
)

export interface StoredRule {
  resource: string
  action: string
  scopes: unknown
}

export function rulesFromRows(rows: readonly StoredRule[]): RuleSet {
  const known: Record<string, Record<string, unknown>> = {}
  for (const { resource, action, scopes } of rows) {
    const rule = { [resource]: { [action]: scopes } }
    if (ruleSetSchema.safeParse(rule).success) {
      known[resource] = { ...known[resource], [action]: scopes }
    }
  }
  return ruleSetSchema.parse(known)
}
