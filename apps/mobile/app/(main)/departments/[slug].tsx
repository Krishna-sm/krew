import { DesignationsScreen } from "@/features/designations"
import { useLocalSearchParams } from "expo-router"

export default function DepartmentSlugRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  return <DesignationsScreen departmentSlug={slug} />
}
