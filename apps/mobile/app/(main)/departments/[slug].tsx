import { useLocalSearchParams } from "expo-router"

import { DesignationsScreen } from "@/features/designations"

export default function DepartmentSlugRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  return <DesignationsScreen departmentSlug={slug} />
}
