import { EditEmployeePageContent, employeeMetadata } from "@/features/employees"
import * as React from "react"

export const metadata = employeeMetadata

export default function EmployeesEditPage() {
  return (
    <React.Suspense fallback={null}>
      <EditEmployeePageContent />
    </React.Suspense>
  )
}
