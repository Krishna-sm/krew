import type {
  UseDepartmentFormOptions,
  UseDepartmentFormReturn,
} from "./use-department-form"
import { useDepartmentForm } from "./use-department-form"

export type UseCreateDepartmentFormOptions = UseDepartmentFormOptions
export type UseCreateDepartmentFormReturn = UseDepartmentFormReturn

export function useCreateDepartmentForm(
  options: UseCreateDepartmentFormOptions
): UseCreateDepartmentFormReturn {
  return useDepartmentForm({ ...options, department: null })
}
