import { z } from "zod"

import { ruleSetSchema } from "./vocabulary"

export const roleIdParamSchema = z.object({ id: z.uuid() })

export const roleSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  locked: z.boolean(),
})

export type RoleResponse = z.output<typeof roleSchema>

export const createRoleSchema = z.strictObject({
  name: z.string().trim().min(2).max(80),
})

export type CreateRoleInput = z.infer<typeof createRoleSchema>

export const updateRoleSchema = z.strictObject({
  name: z.string().trim().min(2).max(80),
})

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>

export const deleteRoleResponseSchema = z.strictObject({
  success: z.literal(true),
  roleId: z.uuid(),
})

export type DeleteRoleResponse = z.infer<typeof deleteRoleResponseSchema>

export const publicManagerSummarySchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  designation: z.string().nullable(),
  department: z.string().nullable(),
  email: z.string(),
  phoneNumber: z.string(),
})

export type PublicManagerSummary = z.output<typeof publicManagerSummarySchema>

export const meResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  designationId: z.uuid().nullable(),
  role: z.string(),
  rules: ruleSetSchema,
  manager: publicManagerSummarySchema.nullable(),
})

export type MeResponse = z.output<typeof meResponseSchema>

const roleSummarySchema = roleSchema.extend({
  memberCount: z.number().int().nonnegative(),
})

export type RoleSummaryResponse = z.output<typeof roleSummarySchema>

export const roleListResponseSchema = z.array(roleSummarySchema)

export const rolePoliciesSchema = z.strictObject({ rules: ruleSetSchema })

export type RolePolicies = z.output<typeof rolePoliciesSchema>
