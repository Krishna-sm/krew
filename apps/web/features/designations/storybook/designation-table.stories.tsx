import type { MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"
import { expect, within } from "storybook/test"

import { DesignationTable } from "../components/designation-table"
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
  title: "Features/Designations/DesignationTable",
  component: DesignationTable,
  parameters: {
    layout: "padded",
  },
  args: {
    designations: mockDesignations.filter((d) => !d.archivedAt),
    isLoading: false,
    onEdit: () => {},
    onArchive: () => {},
    onTransferMembers: () => {},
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
} satisfies Meta<typeof DesignationTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText("Intern")[0]).toBeVisible()
    await expect(canvas.getAllByText("Engineer")[0]).toBeVisible()
  },
}

export const Loading: Story = {
  args: {
    isLoading: true,
  },
}

export const Empty: Story = {
  args: {
    designations: [],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("No designations found")).toBeVisible()
  },
}

export const Archived: Story = {
  args: {
    designations: mockDesignations.filter((d) => Boolean(d.archivedAt)),
    onUnarchive: () => {},
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText("Junior ML Intern")[0]).toBeVisible()
    await expect(canvas.getAllByText("Restore")[0]).toBeVisible()
  },
}
