import type { MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { expect, within } from "storybook/test"
import { DepartmentListView } from "../components/department-list-view"
import type { DepartmentStatusTab } from "../components/department-status-tabs"
import { mockDepartments, mockMembers } from "./fixtures"

const storybookMe: MeResponse = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Storybook User",
  email: "storybook@example.com",
  phoneNumber: "+1234567890",
  role: {
    id: "00000000-0000-4000-8000-000000000002",
    name: "admin",
    locked: false,
  },
  rules: {
    departments: {
      view: ["all"],
      create: ["all"],
      edit: ["all"],
      archive: ["all"],
      transfer_members: ["all"],
    },
  },
}

const meta = {
  title: "Features/Departments/DepartmentListView",
  component: DepartmentListView,
  parameters: {
    layout: "padded",
  },
  args: {
    departments: mockDepartments,
    searchQuery: "",
    onSearchChange: () => {},
    statusTab: "active",
    onStatusTabChange: () => {},
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    onPageChange: () => {},
    onCreateDepartment: () => {},
    onUpdateDepartment: () => {},
    onArchiveDepartment: () => {},
  },
  decorators: [
    (Story) => {
      const [queryClient] = React.useState(
        () =>
          new QueryClient({
            defaultOptions: { queries: { retry: false, staleTime: Infinity } },
          })
      )
      queryClient.setQueryData(ME_QUERY_KEY, storybookMe)

      return (
        <QueryClientProvider client={queryClient}>
          <LocalsProvider locale={locales[0]}>
            <Story />
          </LocalsProvider>
        </QueryClientProvider>
      )
    },
  ],
} satisfies Meta<typeof DepartmentListView>

export default meta
type Story = StoryObj<typeof meta>

function DepartmentListViewWrapper({
  initialStatus = "active" as DepartmentStatusTab,
  initialDepartments = mockDepartments,
  isLoading = false,
}) {
  const [departments, setDepartments] = React.useState(initialDepartments)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusTab, setStatusTab] =
    React.useState<DepartmentStatusTab>(initialStatus)
  const [page, setPage] = React.useState(1)

  const displayedDepartments = React.useMemo(() => {
    return departments.filter((d) => {
      const isArchived = Boolean(d.archivedAt)
      if (statusTab === "active" && isArchived) return false
      if (statusTab === "archived" && !isArchived) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.slug.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [departments, statusTab, searchQuery])

  return (
    <DepartmentListView
      departments={displayedDepartments}
      isLoading={isLoading}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      statusTab={statusTab}
      onStatusTabChange={setStatusTab}
      page={page}
      pageSize={DEFAULT_PAGE_SIZE}
      onPageChange={setPage}
      onCreateDepartment={async (data) => {
        const newDept = {
          id: `d-${Date.now()}`,
          name: data.name,
          slug: data.name.toLowerCase().replace(/\s+/g, "-"),
          code: data.code,
          description: data.description ?? null,
          leadId: null,
          lead: null,
          memberCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: null,
          archivedAt: null,
          remark: null,
        }
        setDepartments((prev) => [newDept, ...prev])
      }}
      onUpdateDepartment={async (id, data) => {
        setDepartments((prev) =>
          prev.map((d) => (d.id === id ? { ...d, ...data } : d))
        )
      }}
      onArchiveDepartment={async (id, remark) => {
        setDepartments((prev) =>
          prev.map((d) =>
            d.id === id
              ? { ...d, archivedAt: new Date().toISOString(), remark }
              : d
          )
        )
      }}
      onUnarchiveDepartment={async (id) => {
        setDepartments((prev) =>
          prev.map((d) =>
            d.id === id ? { ...d, archivedAt: null, remark: null } : d
          )
        )
      }}
      onTransferMembers={async () => {
        // mock transfer
      }}
      membersForTransfer={mockMembers}
    />
  )
}

export const Default: Story = {
  render: () => <DepartmentListViewWrapper />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText("Programming")[0]).toBeVisible()
    await expect(canvas.getAllByText("Human Resource")[0]).toBeVisible()
    await expect(canvas.getAllByText("DevOps & Cloud")[0]).toBeVisible()
  },
}

export const Archived: Story = {
  render: () => <DepartmentListViewWrapper initialStatus="archived" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText("Legacy Support")[0]).toBeVisible()
  },
}

export const Loading: Story = {
  render: () => <DepartmentListViewWrapper isLoading />,
}

export const Empty: Story = {
  render: () => <DepartmentListViewWrapper initialDepartments={[]} />,
}
