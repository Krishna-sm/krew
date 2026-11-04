import { z } from "zod"
import { ruleSetSchema } from "./vocabulary"

export const roleIdParamSchema = z.object({ id: z.uuid() })

export const roleSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  locked: z.boolean(),
})

export const meResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  designationId: z.uuid().nullable(),
  role: z.string(),
  rules: ruleSetSchema,
})

export type MeResponse = z.output<typeof meResponseSchema>

const roleSummarySchema = roleSchema.extend({
  memberCount: z.number().int().nonnegative(),
})

export type RoleSummaryResponse = z.output<typeof roleSummarySchema>

export const roleListResponseSchema = z.array(roleSummarySchema)

export const rolePoliciesSchema = z.strictObject({ rules: ruleSetSchema })

export type RolePolicies = z.output<typeof rolePoliciesSchema>
