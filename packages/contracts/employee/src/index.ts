import { isValidE164 } from "@krew/infra/phoneNumber"
import { sanitizeString } from "@krew/infra/validation"
import { z } from "zod"

export const employeeFormMessages = {
  name: {
    required: "Name is required.",
    tooShort: "Name must be at least 2 characters.",
    tooLong: "Name cannot exceed 100 characters.",
    invalid: "Name must be between 2 and 100 characters.",
  },
  phoneNumber: {
    required: "Phone number is required.",
    invalid: "Please enter a valid phone number in E.164 format.",
  },
  email: {
    required: "Email is required.",
    invalid: "Please enter a valid email address.",
  },
  departmentId: {
    required: "Department is required.",
    invalid: "Please select a valid department.",
  },
  designationId: {
    required: "Designation is required.",
    invalid: "Please select a valid designation.",
  },
  roleId: {
    required: "Role is required.",
    invalid: "Please select a valid role.",
  },
  image: {
    invalid: "Picture URL must be a valid URL.",
    tooLong: "Picture URL cannot exceed 2048 characters.",
  },
} as const

const sanitizedNameSchema = z
  .string()
  .transform(sanitizeString)
  .pipe(z.string().min(2).max(100))

const emailSchema = z.string().trim().toLowerCase().pipe(z.string().email())

const phoneNumberSchema = z.string().trim().refine(isValidE164, {
  message: employeeFormMessages.phoneNumber.invalid,
})

const imageSchema = z.url().max(2048).optional()

export const createEmployeeSchema = z.strictObject({
  name: sanitizedNameSchema,
  phoneNumber: phoneNumberSchema,
  email: emailSchema,
  departmentId: z.uuid(),
  designationId: z.uuid(),
  roleId: z.uuid(),
  image: imageSchema,
})

export type CreateEmployeeInput = z.input<typeof createEmployeeSchema>
export type CreateEmployeeOutput = z.output<typeof createEmployeeSchema>

export const DEFAULT_EMPLOYEE_ROLE_ID = "00000000-0000-4000-8000-000000000004"

export const employeeResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  email: z.string().email(),
  emailVerified: z.boolean(),
  phoneNumber: z.string(),
  phoneNumberVerified: z.boolean(),
  image: z.string().nullable(),
  roleId: z.uuid(),
  departmentId: z.uuid().nullable(),
  designationId: z.uuid().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime().nullable(),
  archivedAt: z.iso.datetime().nullable(),
  remark: z.string().nullable(),
})

export type EmployeeResponse = z.output<typeof employeeResponseSchema>
