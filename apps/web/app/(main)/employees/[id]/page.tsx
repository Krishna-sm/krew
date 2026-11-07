import {
  EmployeeDetailPageContent,
  employeeMetadata,
} from "@/features/employees"
import * as React from "react"

export const metadata = employeeMetadata

export default function EmployeeDetailPage() {
  return (
    <React.Suspense fallback={null}>
      <EmployeeDetailPageContent />
    </React.Suspense>
  )
}
