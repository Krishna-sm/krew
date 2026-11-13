import {
  type Action,
  ACTIONS,
  GRANT_ALL,
  type Resource,
  type RuleSet,
  type Scope,
  scopesOf,
} from "@krew/contracts-access-control"
import { or, type SQL, sql } from "drizzle-orm"

import type { Actor } from "./dtos/actor"

interface PredicateCheck {
  matches: (actor: Actor, subject: object) => boolean
  sql: (actor: Actor) => SQL
}

const PREDICATE_CHECKS: { [S in Scope]: PredicateCheck } = {
  all: { matches: () => true, sql: () => sql`true` },
}

export function effectiveRules(actor: Actor): RuleSet {
  return actor.locked ? GRANT_ALL : actor.rules
}

export function can<R extends Resource>(
  actor: Actor,
  resource: R,
  action: Action<R>,
  subject?: object
): boolean {
  const rules = effectiveRules(actor)
  const scopes = scopesOf(rules, resource, action)
  if (scopes.length === 0) return false
  if (subject === undefined) return true

  const matches = (granted: readonly Scope[]) =>
    granted.some((scope) => PREDICATE_CHECKS[scope].matches(actor, subject))

  const resourceActions = ACTIONS[resource] as readonly string[]
  const hasView = resourceActions.includes("view")
  const viewAllowed = hasView
    ? matches(scopesOf(rules, resource, "view" as Action<R>))
    : true

  return viewAllowed && matches(scopes)
}

export function where<R extends Resource>(
  actor: Actor,
  resource: R,
  action: Action<R>
): SQL {
  const scopes = scopesOf(effectiveRules(actor), resource, action)
  return (
    or(...scopes.map((scope) => PREDICATE_CHECKS[scope].sql(actor))) ??
    sql`false`
  )
}
