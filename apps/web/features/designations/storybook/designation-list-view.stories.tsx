import type { MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { expect, within } from "storybook/test"

import { DesignationListView } from "../components/designation-list-view"
import type { DesignationStatusTab } from "../components/designation-status-tabs"
import { mockDesignations } from "./fixtures"

const storybookMe: MeResponse = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Storybook User",
  email: "storybook@example.com",
  phoneNumber: "+1234567890",
  designationId: null,
  role: "admin",
  manager: null,
  rules: {
    designations: {
      view: ["all"],
      create: ["all"],
      edit: ["all"],
      archive: ["all"],
    },
  },
}

const meta = {
  title: "Features/Designations/DesignationListView",
  component: DesignationListView,
  parameters: {
    layout: "padded",
  },
  args: {
    designations: mockDesignations,
    searchQuery: "",
    onSearchChange: () => {},
    statusTab: "active",
    onStatusTabChange: () => {},
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    onPageChange: () => {},
    onCreateDesignation: () => {},
    onUpdateDesignation: () => {},
    onArchiveDesignation: () => {},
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
} satisfies Meta<typeof DesignationListView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Designations")).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Create" })).toBeVisible()
  },
}

export const FilteredArchived: Story = {
  args: {
    statusTab: "archived" as DesignationStatusTab,
    designations: mockDesignations.filter((d) => Boolean(d.archivedAt)),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText("Junior ML Intern")[0]).toBeVisible()
  },
}
