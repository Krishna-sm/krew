import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as React from "react"

import { RolesView } from "../components/roles-view"
import { mockRoleRules, mockRoles } from "./fixtures"

const storybookAdminMe: MeResponse = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Storybook Admin",
  email: "admin@example.com",
  phoneNumber: "+1000000000",
  designationId: null,
  role: "super_admin",
  manager: null,
  rules: GRANT_ALL,
}

const meta = {
  title: "Features/Roles/RolesView",
  component: RolesView,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    roles: mockRoles,
    selectedRoleId: mockRoles[1]!.id,
    selectedRole: mockRoles[1],
    onSelectRole: () => {},
    getRoleRules: (id: string) => mockRoleRules[id] ?? {},
    onToggleAction: () => {},
    changedCells: [],
    dirtyRoleIds: new Set(),
    isDirty: false,
    isReviewModalOpen: false,
    onOpenReviewModal: () => {},
    onDiscard: () => {},
    onApply: () => {},
    isApplying: false,
    canEditRoles: true,
  },
  decorators: [
    (Story) => {
      const [queryClient] = React.useState(
        () =>
          new QueryClient({
            defaultOptions: { queries: { retry: false, staleTime: Infinity } },
          })
      )
      queryClient.setQueryData(ME_QUERY_KEY, storybookAdminMe)

      return (
        <QueryClientProvider client={queryClient}>
          <LocalsProvider>
            <div className="flex h-screen w-screen flex-col overflow-hidden">
              <Story />
            </div>
          </LocalsProvider>
        </QueryClientProvider>
      )
    },
  ],
} satisfies Meta<typeof RolesView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LockedRoleSelected: Story = {
  args: {
    selectedRoleId: mockRoles[0]!.id,
    selectedRole: mockRoles[0],
  },
}

export const WithDraftChanges: Story = {
  args: {
    selectedRoleId: mockRoles[1]!.id,
    selectedRole: mockRoles[1],
    changedCells: [
      {
        roleId: mockRoles[1]!.id,
        roleName: mockRoles[1]!.name,
        resource: "roles",
        action: "edit",
        fromScopes: [],
        toScopes: ["all"],
      },
      {
        roleId: mockRoles[2]!.id,
        roleName: mockRoles[2]!.name,
        resource: "departments",
        action: "create",
        fromScopes: [],
        toScopes: ["all"],
      },
    ],
    dirtyRoleIds: new Set([mockRoles[1]!.id, mockRoles[2]!.id]),
    isDirty: true,
  },
}

export const ReviewModalOpen: Story = {
  args: {
    ...WithDraftChanges.args,
    isReviewModalOpen: true,
  },
}

export const ReadOnlyPermissions: Story = {
  args: {
    canEditRoles: false,
  },
}

export const CreateModalOpen: Story = {
  args: {
    isCreateModalOpen: true,
    onOpenCreateModal: () => {},
    onCreateRole: () => {},
  },
}

export const EditModalOpen: Story = {
  args: {
    isEditModalOpen: true,
    onOpenEditModal: () => {},
    onEditRole: () => {},
  },
}

export const DeleteModalOpen: Story = {
  args: {
    isDeleteModalOpen: true,
    onOpenDeleteModal: () => {},
    onDeleteRole: () => {},
  },
}
