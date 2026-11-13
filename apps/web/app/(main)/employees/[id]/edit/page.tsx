import * as React from "react"

import { EditEmployeePageContent, employeeMetadata } from "@/features/employees"

export const metadata = employeeMetadata

export default function EmployeesEditPage() {
  return (
    <React.Suspense fallback={null}>
      <EditEmployeePageContent />
    </React.Suspense>
  )
}
