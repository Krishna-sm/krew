import { sanitizeString } from "@krew/infra/validation"
import { z } from "zod"

/** Translation key constants for designation validation messages */
export const DESIGNATION_VALIDATION_KEYS = {
  nameRequired: "designation.errors.nameRequired",
  nameTooShort: "designation.errors.nameTooShort",
  nameTooLong: "designation.errors.nameTooLong",
  descriptionTooLong: "designation.errors.descriptionTooLong",
  remarkTooLong: "designation.errors.remarkTooLong",
} as const

export const designationFormMessages = {
  name: {
    required: "Designation name is required.",
    tooShort: "Designation name must be at least 2 characters.",
    tooLong: "Designation name cannot exceed 100 characters.",
    invalid: "Designation name must be between 2 and 100 characters.",
  },
  description: {
    tooLong: "Description cannot exceed 500 characters.",
    invalid: "Description cannot exceed 500 characters.",
  },
  reassignTo: {
    invalid: "Please select a valid target designation.",
  },
  remark: {
    tooLong: "Remark cannot exceed 500 characters.",
    invalid: "Remark cannot exceed 500 characters.",
  },
} as const

const sanitizedNameSchema = z
  .string({
    error: DESIGNATION_VALIDATION_KEYS.nameRequired,
  })
  .transform(sanitizeString)
  .pipe(
    z
      .string()
      .min(1, { message: DESIGNATION_VALIDATION_KEYS.nameRequired })
      .min(2, { message: DESIGNATION_VALIDATION_KEYS.nameTooShort })
      .max(100, { message: DESIGNATION_VALIDATION_KEYS.nameTooLong })
  )

const sanitizedDescriptionSchema = z
  .string()
  .transform(sanitizeString)
  .pipe(
    z
      .string()
      .max(500, { message: DESIGNATION_VALIDATION_KEYS.descriptionTooLong })
  )

export const createDesignationSchema = z.object({
  name: sanitizedNameSchema,
  description: sanitizedDescriptionSchema.optional(),
})

export type CreateDesignationInput = z.input<typeof createDesignationSchema>
export type CreateDesignationOutput = z.output<typeof createDesignationSchema>

export const updateDesignationSchema = z.object({
  name: sanitizedNameSchema.optional(),
  description: sanitizedDescriptionSchema.nullable().optional(),
})

export type UpdateDesignationInput = z.input<typeof updateDesignationSchema>
export type UpdateDesignationOutput = z.output<typeof updateDesignationSchema>

export const listDesignationsQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(["active", "archived"]).optional(),
  includeArchived: z.stringbool().default(false),
})

export type ListDesignationsQuery = z.infer<typeof listDesignationsQuerySchema>

export const designationIdParamSchema = z.object({
  id: z.uuid(),
})

export type DesignationIdParam = z.infer<typeof designationIdParamSchema>

export const bulkTransferMembersSchema = z.object({
  userIds: z.array(z.uuid()).min(1),
  targetDesignationId: z.uuid(),
})

export type BulkTransferMembersInput = z.infer<typeof bulkTransferMembersSchema>

export const archiveDesignationSchema = z.object({
  reassignTo: z.uuid().nullable().optional(),
  remark: z
    .string()
    .transform(sanitizeString)
    .pipe(
      z
        .string()
        .max(500, { message: DESIGNATION_VALIDATION_KEYS.remarkTooLong })
    )
    .optional(),
})

export type ArchiveDesignationInput = z.infer<typeof archiveDesignationSchema>

export const designationResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime().nullable(),
  archivedAt: z.iso.datetime().nullable(),
  remark: z.string().nullable(),
})

export type DesignationResponse = z.output<typeof designationResponseSchema>

export const designationSummaryResponseSchema =
  designationResponseSchema.extend({
    headcount: z.number().int().nonnegative(),
  })

export type DesignationSummaryResponse = z.output<
  typeof designationSummaryResponseSchema
>

export const designationListResponseSchema = z.array(
  designationSummaryResponseSchema
)

export type DesignationListResponse = z.output<
  typeof designationListResponseSchema
>

export const transferMembersResponseSchema = z.strictObject({
  transferredCount: z.number().int().nonnegative(),
})

export type TransferMembersResponse = z.output<
  typeof transferMembersResponseSchema
>

export const archiveDesignationResponseSchema = z.strictObject({
  success: z.literal(true),
  reassignedCount: z.number().int().nonnegative(),
})

export type ArchiveDesignationResponse = z.output<
  typeof archiveDesignationResponseSchema
>

export const unarchiveDesignationResponseSchema = z.strictObject({
  success: z.literal(true),
})

export type UnarchiveDesignationResponse = z.output<
  typeof unarchiveDesignationResponseSchema
>
