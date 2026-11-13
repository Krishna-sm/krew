import * as React from "react"

import {
  EmployeeDetailPageContent,
  employeeMetadata,
} from "@/features/employees"

export const metadata = employeeMetadata

export default function EmployeeDetailPage() {
  return (
    <React.Suspense fallback={null}>
      <EmployeeDetailPageContent />
    </React.Suspense>
  )
}
