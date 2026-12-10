import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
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
    notInDepartment:
      "Selected designation does not belong to the chosen department.",
  },
  roleId: {
    required: "Role is required.",
    invalid: "Please select a valid role.",
  },
  managerId: {
    required: "Reporting manager is required.",
    invalid: "Please select a valid reporting manager.",
    notInDepartment:
      "Selected reporting manager does not belong to the chosen department.",
  },
  image: {
    invalid: "Picture URL must be a valid URL.",
    tooLong: "Picture URL cannot exceed 2048 characters.",
  },
  remark: {
    tooLong: "Remark cannot exceed 500 characters.",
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

const imageSchema = z
  .preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z
      .httpUrl({ message: employeeFormMessages.image.invalid })
      .max(2048)
      .nullable()
      .optional()
  )
  .default(null)

export const createEmployeeSchema = z.strictObject({
  name: sanitizedNameSchema,
  phoneNumber: phoneNumberSchema,
  email: emailSchema,
  departmentId: z.uuid(),
  designationId: z.uuid(),
  roleId: z.uuid(),
  managerId: z.uuid().nullable(),
  image: imageSchema,
})

export type CreateEmployeeInput = z.input<typeof createEmployeeSchema>
export type CreateEmployeeOutput = z.output<typeof createEmployeeSchema>

export const updateEmployeeSchema = z.strictObject({
  name: sanitizedNameSchema.optional(),
  phoneNumber: phoneNumberSchema.optional(),
  email: emailSchema.optional(),
  departmentId: z.uuid().optional(),
  designationId: z.uuid().optional(),
  roleId: z.uuid().optional(),
  managerId: z.uuid().nullable().optional(),
  image: imageSchema.optional(),
})

export type UpdateEmployeeInput = z.input<typeof updateEmployeeSchema>
export type UpdateEmployeeOutput = z.output<typeof updateEmployeeSchema>

export const DEFAULT_EMPLOYEE_ROLE_ID = "00000000-0000-4000-8000-000000000004"

export const SUPER_ADMIN_MANAGER_VALUE = "__super_admin__"

export const DEFAULT_REPORTING_MANAGER = {
  id: SUPER_ADMIN_MANAGER_VALUE,
  name: "Super Admin",
  designation: "Super Admin",
  department: null,
  email: "krishna.web18@gmail.com",
  phoneNumber: "+919988776655",
} as const

export interface ReportingManagerOption {
  value: string
  managerId: string | null
  name: string
  designation: string | null
  department: string | null
  isConstantRoot: boolean
}

export const DEFAULT_REPORTING_MANAGER_OPTION: ReportingManagerOption = {
  value: SUPER_ADMIN_MANAGER_VALUE,
  managerId: null,
  name: DEFAULT_REPORTING_MANAGER.name,
  designation: DEFAULT_REPORTING_MANAGER.designation,
  department: DEFAULT_REPORTING_MANAGER.department,
  isConstantRoot: true,
}

export function buildReportingManagerOptions(
  employees: readonly EmployeeSummaryResponse[],
  options: { departmentId?: string; excludeEmployeeId?: string }
): ReportingManagerOption[] {
  const { departmentId, excludeEmployeeId } = options
  if (!departmentId) return []

  const deptEmployees: ReportingManagerOption[] = employees
    .filter(
      (emp) =>
        !emp.isRootAccount &&
        emp.departmentId === departmentId &&
        (!excludeEmployeeId || emp.id !== excludeEmployeeId)
    )
    .map((emp) => ({
      value: emp.id,
      managerId: emp.id,
      name: emp.name,
      designation: emp.designation,
      department: emp.department,
      isConstantRoot: false,
    }))

  return [DEFAULT_REPORTING_MANAGER_OPTION, ...deptEmployees]
}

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
  managerId: z.uuid().nullable(),
  directReportCount: z.number().int().nonnegative(),
  isActiveManager: z.boolean(),
  isRootAccount: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime().nullable(),
  archivedAt: z.iso.datetime().nullable(),
  remark: z.string().nullable(),
})

export type EmployeeResponse = z.output<typeof employeeResponseSchema>

const emptyToUndefined = z
  .string()
  .trim()
  .length(0)
  .transform(() => undefined)

export const checkEmployeeAvailabilityQuerySchema = z.object({
  email: emptyToUndefined.or(
    z.string().trim().toLowerCase().pipe(z.string().email()).optional()
  ),
  phoneNumber: emptyToUndefined.or(
    z
      .string()
      .trim()
      .refine(isValidE164, {
        message: employeeFormMessages.phoneNumber.invalid,
      })
      .optional()
  ),
  excludeUserId: emptyToUndefined.or(z.uuid().optional()),
})

export type CheckEmployeeAvailabilityQuery = z.input<
  typeof checkEmployeeAvailabilityQuerySchema
>

export const employeeAvailabilityResponseSchema = z.strictObject({
  emailAvailable: z.boolean(),
  phoneAvailable: z.boolean(),
})

export type EmployeeAvailabilityResponse = z.output<
  typeof employeeAvailabilityResponseSchema
>

export const getEmployeesQuerySchema = z.object({
  search: emptyToUndefined.or(z.string().trim().optional()),
  departmentId: emptyToUndefined.or(z.uuid().optional()),
  designationId: emptyToUndefined.or(z.uuid().optional()),
  roleId: emptyToUndefined.or(z.uuid().optional()),
  status: emptyToUndefined
    .or(z.enum(["active", "archived"]).optional())
    .default("active"),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce
    .number()
    .int()
    .positive()
    .max(100)
    .default(DEFAULT_PAGE_SIZE),
  sortBy: z
    .enum(["name", "createdAt", "department", "designation", "role"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
})

export type GetEmployeesQuery = z.input<typeof getEmployeesQuerySchema>
export type GetEmployeesQueryOutput = z.output<typeof getEmployeesQuerySchema>

export const employeeSummaryResponseSchema = z.strictObject({
  id: z.uuid(),
  name: z.string(),
  email: z.string().email(),
  phoneNumber: z.string(),
  image: z.string().nullable(),
  departmentId: z.uuid().nullable(),
  department: z.string().nullable(),
  designation: z.string().nullable(),
  role: z.string(),
  managerId: z.uuid().nullable(),
  directReportCount: z.number().int().nonnegative(),
  isActiveManager: z.boolean(),
  isRootAccount: z.boolean(),
  status: z.enum(["active", "archived"]),
  createdAt: z.iso.datetime(),
  archivedAt: z.iso.datetime().nullable(),
})

export type EmployeeSummaryResponse = z.output<
  typeof employeeSummaryResponseSchema
>

export const employeeListResponseSchema = z.strictObject({
  items: z.array(employeeSummaryResponseSchema),
  totalCount: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
})

export type EmployeeListResponse = z.output<typeof employeeListResponseSchema>

export const employeeIdParamSchema = z.strictObject({
  id: z.uuid(),
})

export type EmployeeIdParam = z.infer<typeof employeeIdParamSchema>

export const archiveEmployeeSchema = z.object({
  remark: emptyToUndefined
    .or(
      z.string().transform(sanitizeString).pipe(z.string().max(500)).optional()
    )
    .optional(),
})

export type ArchiveEmployeeInput = z.infer<typeof archiveEmployeeSchema>

export const archiveEmployeeResponseSchema = z.strictObject({
  success: z.literal(true),
})

export type ArchiveEmployeeResponse = z.output<
  typeof archiveEmployeeResponseSchema
>

export const unarchiveEmployeeResponseSchema = z.strictObject({
  success: z.literal(true),
})

export type UnarchiveEmployeeResponse = z.output<
  typeof unarchiveEmployeeResponseSchema
>
