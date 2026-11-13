import { useLocalSearchParams } from "expo-router"

import { RoleDetailScreen } from "@/features/roles"

export default function RoleDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <RoleDetailScreen roleId={id} />
}
