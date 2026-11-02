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
  includeArchived: z.coerce.boolean().default(false),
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

export const departmentFormMessages = {
  name: {
    required: "Please enter a department name.",
    invalid: "Department name must be between 2 and 100 characters.",
  },
  code: {
    required: "Please enter a department code.",
    invalid: "Code must be 2 to 10 alphanumeric characters (e.g. HR, DEVOPS).",
  },
  description: {
    invalid: "Description cannot exceed 500 characters.",
  },
  leadId: {
    invalid: "Please select a valid department lead.",
  },
  remark: {
    required: "Please provide a remark for archiving this department.",
    invalid: "Archive remark must be between 2 and 500 characters.",
  },
} as const
