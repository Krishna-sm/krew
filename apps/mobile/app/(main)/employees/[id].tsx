import { useLocalSearchParams } from "expo-router"

import { EmployeeDetailScreen } from "@/features/employees"

export default function EmployeeDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <EmployeeDetailScreen employeeId={id} />
}
