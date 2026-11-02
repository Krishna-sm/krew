import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { getResources } from "@krew/locals/server"
import type { Metadata } from "next"
import { Suspense } from "react"
import { DepartmentPageContent } from "./department-page-content"

export const metadata: Metadata = {
  title: "Departments | Krew",
  description: "Company department management and team directories",
}

export default async function DepartmentsPage() {
  const initialData = await getResources({
    locale: locales[0],
    namespaces: ["common", "auth", "department"],
  })

  return (
    <LocalsProvider
      locale={initialData.locale}
      initialResources={initialData.resources}
      fallbackResources={initialData.fallbackResources}
    >
      <Suspense fallback={null}>
        <DepartmentPageContent />
      </Suspense>
    </LocalsProvider>
  )
}
