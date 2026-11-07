import { EmployeeDetailScreen } from "@/features/employees"
import { useLocalSearchParams } from "expo-router"

export default function EmployeeDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <EmployeeDetailScreen employeeId={id} />
}
