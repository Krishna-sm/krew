import { z } from "zod"

export const PREDICATES = ["all", "own", "team"] as const

const scopeSchema = z.enum(PREDICATES).extract(["all"])

export type Scope = z.output<typeof scopeSchema>

const scopes = z.array(scopeSchema).min(1).optional()

const departmentRulesSchema = z.strictObject({
  view: scopes,
  create: scopes,
  edit: scopes,
  archive: scopes,
  transfer_members: scopes,
})

const designationRulesSchema = z.strictObject({
  view: scopes,
  create: scopes,
  edit: scopes,
  archive: scopes,
})

const roleRulesSchema = z.strictObject({
  view: scopes,
  edit: scopes,
})

export const ruleSetSchema = z.strictObject({
  departments: departmentRulesSchema.optional(),
  designations: designationRulesSchema.optional(),
  roles: roleRulesSchema.optional(),
})

export type RuleSet = z.output<typeof ruleSetSchema>

export type Resource = keyof RuleSet

export type Action<R extends Resource> = Extract<
  keyof NonNullable<RuleSet[R]>,
  string
>

export type Predicate<R extends Resource> =
  NonNullable<NonNullable<RuleSet[R]>[Action<R>]> extends readonly (infer P)[]
    ? P
    : never

export const RESOURCES = ruleSetSchema.keyof().options

export const ACTIONS = {
  departments: departmentRulesSchema.keyof().options,
  designations: designationRulesSchema.keyof().options,
  roles: roleRulesSchema.keyof().options,
} as const satisfies { [R in Resource]: readonly Action<R>[] }

export const RESOURCE_PREDICATES = {
  departments: ["all"],
  designations: ["all"],
  roles: ["all"],
} as const satisfies { [R in Resource]: readonly Predicate<R>[] }
