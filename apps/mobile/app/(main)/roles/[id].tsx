import { RoleDetailScreen } from "@/features/roles"
import { useLocalSearchParams } from "expo-router"

export default function RoleDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <RoleDetailScreen roleId={id} />
}
