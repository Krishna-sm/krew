import { z } from "zod"

export const departmentCodeRegex = /^[A-Za-z0-9_-]+$/
export const departmentSlugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Converts any department name/title into a URL-friendly, sanitized slug.
 */
export function toSlug(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(100),
  code: z
    .string()
    .trim()
    .min(2)
    .max(10)
    .regex(departmentCodeRegex)
    .transform((val) => val.toUpperCase()),
  description: z.string().trim().max(500).optional(),
  leadId: z.string().uuid().nullable().optional(),
})

export type CreateDepartmentInput = z.input<typeof createDepartmentSchema>
export type CreateDepartmentOutput = z.output<typeof createDepartmentSchema>

export const updateDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(10)
    .regex(departmentCodeRegex)
    .transform((val) => val.toUpperCase())
    .optional(),
  description: z.string().trim().max(500).nullable().optional(),
  leadId: z.string().uuid().nullable().optional(),
})

export type UpdateDepartmentInput = z.input<typeof updateDepartmentSchema>
export type UpdateDepartmentOutput = z.output<typeof updateDepartmentSchema>

export const listDepartmentsQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(["active", "archived"]).optional(),
  includeArchived: z.stringbool().default(false),
})

export type ListDepartmentsQuery = z.infer<typeof listDepartmentsQuerySchema>

export const bulkTransferMembersSchema = z.object({
  userIds: z.array(z.string().uuid()).min(1),
  targetDepartmentId: z.string().uuid(),
})

export type BulkTransferMembersInput = z.infer<typeof bulkTransferMembersSchema>

export const archiveDepartmentSchema = z.object({
  remark: z.string().trim().min(2).max(500),
})

export type ArchiveDepartmentInput = z.infer<typeof archiveDepartmentSchema>

export const departmentIdParamSchema = z.object({ id: z.uuid() })
export type DepartmentIdParam = z.infer<typeof departmentIdParamSchema>

export const departmentSlugParamSchema = z.object({
  slug: z.string().toLowerCase().regex(departmentSlugRegex),
})
export type DepartmentSlugParam = z.infer<typeof departmentSlugParamSchema>

export const departmentResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  code: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  leadId: z.uuid().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime().nullable(),
  archivedAt: z.iso.datetime().nullable(),
  remark: z.string().nullable(),
})

export type DepartmentResponse = z.output<typeof departmentResponseSchema>

const departmentLeadResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
})

const departmentSummaryResponseSchema = departmentResponseSchema.extend({
  memberCount: z.number().int().nonnegative(),
  lead: departmentLeadResponseSchema.nullable(),
})

export type DepartmentSummaryResponse = z.output<
  typeof departmentSummaryResponseSchema
>

export const departmentListResponseSchema = z.array(
  departmentSummaryResponseSchema
)

export const departmentMemberResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
  role: z.string(),
})

export type DepartmentMemberResponse = z.output<
  typeof departmentMemberResponseSchema
>

export const departmentMembersResponseSchema = z.array(
  departmentMemberResponseSchema
)

export const transferMembersResponseSchema = z.strictObject({
  transferredCount: z.number().int().nonnegative(),
})

export type TransferMembersResponse = z.output<
  typeof transferMembersResponseSchema
>

export const archiveDepartmentResponseSchema = z.strictObject({
  success: z.literal(true),
})

export type ArchiveDepartmentResponse = z.output<
  typeof archiveDepartmentResponseSchema
>

export const unarchiveDepartmentResponseSchema = z.strictObject({
  success: z.literal(true),
})

export type UnarchiveDepartmentResponse = z.output<
  typeof unarchiveDepartmentResponseSchema
>

export const departmentFormMessages = {
  name: {
    required: "Please enter a department name.",
    tooShort: "Department name must be at least 2 characters.",
    tooLong: "Department name cannot exceed 100 characters.",
    invalid: "Department name must be between 2 and 100 characters.",
  },
  code: {
    required: "Please enter a department code.",
    tooShort: "Department code must be at least 2 characters.",
    tooLong: "Department code cannot exceed 10 characters.",
    invalid: "Code must be 2 to 10 alphanumeric characters (e.g. HR, DEVOPS).",
  },
  description: {
    tooLong: "Description cannot exceed 500 characters.",
    invalid: "Description cannot exceed 500 characters.",
  },
  leadId: {
    invalid: "Please select a valid department lead.",
  },
  remark: {
    required: "Please provide a remark for archiving this department.",
    tooShort: "Archive remark must be at least 2 characters.",
    tooLong: "Archive remark cannot exceed 500 characters.",
    invalid: "Archive remark must be between 2 and 500 characters.",
  },
} as const
