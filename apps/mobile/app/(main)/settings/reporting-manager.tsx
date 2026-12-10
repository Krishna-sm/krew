import { router } from "expo-router"

import { ReportingManagerScreen } from "@/features/settings"
import { usePermissions } from "@/lib/access-control"

export default function ReportingManagerRoute() {
  const { user: meUser, isLoading: isMeLoading } = usePermissions()

  return (
    <ReportingManagerScreen
      manager={meUser?.manager ?? null}
      isLoading={isMeLoading && !meUser}
      onBack={() => router.back()}
    />
  )
}
