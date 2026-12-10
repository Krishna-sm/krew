import { GRANT_ALL, type MeResponse } from "@krew/contracts-access-control"
import { ME_QUERY_KEY } from "@krew/feature-access-control/client"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { mockRoleRules, mockRoles } from "../storybook/fixtures"
import { RolesPageContent } from "./roles-page-content"
import { RolesView } from "./roles-view"

describe("Roles Management View", () => {
  const adminMe: MeResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Admin User",
    email: "admin@example.com",
    phoneNumber: "+1000000000",
    designationId: null,
    role: "super_admin",
    manager: null,
    rules: GRANT_ALL,
  }

  const renderWithProviders = (
    ui: React.ReactNode,
    meData: MeResponse = adminMe
  ) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    })
    queryClient.setQueryData(ME_QUERY_KEY, meData)

    return renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>{ui}</LocalsProvider>
      </QueryClientProvider>
    )
  }

  it("lists roles from GET /api/roles with member counts", () => {
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={mockRoles[1]!.id}
        selectedRole={mockRoles[1]}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={true}
      />
    )

    // Roles and member counts are displayed
    expect(html).toContain("admin")
    expect(html).toContain("manager")
    expect(html).toContain("employee")
    expect(html).toContain("3 members")
    expect(html).toContain("8 members")
    expect(html).toContain("42 members")
  })

  it("shows a lock on the locked role and renders with no editable cell", () => {
    const lockedRole = mockRoles[0]!
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={lockedRole.id}
        selectedRole={lockedRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={true}
      />
    )

    // Lock glyph is rendered
    expect(html).toContain("lucide-lock")
    expect(html).toContain('aria-label="Locked"')

    // Notice about locked role is shown
    expect(html).toContain("System-level role policies cannot be edited")

    // Every switch element has disabled attribute (no editable cell)
    const switchMatches = html.match(/role="switch"[^>]*>/g) ?? []
    expect(switchMatches.length).toBeGreaterThan(0)
    for (const s of switchMatches) {
      expect(s).toContain("disabled")
    }
  })

  it("shows each resource's actions as rows", () => {
    const editableRole = mockRoles[1]!
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={editableRole.id}
        selectedRole={editableRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={true}
      />
    )

    // Resources
    expect(html).toContain("Departments")
    expect(html).toContain("Designations")
    expect(html).toContain("Roles")

    // Actions
    expect(html).toContain("Transfer Members")
    expect(html).toContain("Archive")
  })

  it("renders draft badge and review changes buttons when edits exist", () => {
    const editableRole = mockRoles[1]!
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={editableRole.id}
        selectedRole={editableRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[
          {
            roleId: editableRole.id,
            roleName: editableRole.name,
            resource: "roles",
            action: "edit",
            fromScopes: [],
            toScopes: ["all"],
          },
        ]}
        dirtyRoleIds={new Set([editableRole.id])}
        isDirty={true}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={true}
      />
    )

    expect(html).toContain("Draft")
    expect(html).toContain(">Review<")
    expect(html).toContain("Discard")
    expect(html).not.toContain("Apply")
  })

  it("disables every switch and hides controls when user lacks roles.edit", () => {
    const editableRole = mockRoles[1]!
    const viewOnlyMe: MeResponse = {
      ...adminMe,
      rules: {
        roles: {
          view: ["all"],
        },
      },
    }

    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={editableRole.id}
        selectedRole={editableRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={false}
      />,
      viewOnlyMe
    )

    // All switches are disabled for read-only user
    const switchMatches = html.match(/role="switch"[^>]*>/g) ?? []
    expect(switchMatches.length).toBeGreaterThan(0)
    for (const s of switchMatches) {
      expect(s).toContain("disabled")
    }
  })

  it("renders forbidden notice when user lacks roles.view", () => {
    const noAccessMe: MeResponse = {
      ...adminMe,
      rules: {},
    }

    const html = renderWithProviders(<RolesPageContent />, noAccessMe)
    expect(html).toContain("Access Denied")
    expect(html).toContain(
      "You do not have permission to view roles and policies."
    )
  })

  it("renders Create Role, Rename Role, and Delete Role buttons for editable roles when canEditRoles is true", () => {
    const editableRole = mockRoles[1]!
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={editableRole.id}
        selectedRole={editableRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={true}
        onOpenCreateModal={() => {}}
        onOpenEditModal={() => {}}
        onOpenDeleteModal={() => {}}
        onCreateRole={() => {}}
        onEditRole={() => {}}
        onDeleteRole={() => {}}
      />
    )

    expect(html).toContain('data-testid="role-create-button"')
    expect(html).toContain('data-testid="role-edit-button"')
    expect(html).toContain('data-testid="role-delete-button"')
  })

  it("does not render Rename Role or Delete Role buttons on the locked role", () => {
    const lockedRole = mockRoles[0]!
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={lockedRole.id}
        selectedRole={lockedRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={true}
        onOpenCreateModal={() => {}}
        onOpenEditModal={() => {}}
        onOpenDeleteModal={() => {}}
        onCreateRole={() => {}}
        onEditRole={() => {}}
        onDeleteRole={() => {}}
      />
    )

    expect(html).toContain('data-testid="role-create-button"')
    expect(html).not.toContain('data-testid="role-edit-button"')
    expect(html).not.toContain('data-testid="role-delete-button"')
  })

  it("does not render Create Role, Rename Role, or Delete Role when canEditRoles is false", () => {
    const editableRole = mockRoles[1]!
    const html = renderWithProviders(
      <RolesView
        roles={mockRoles}
        selectedRoleId={editableRole.id}
        selectedRole={editableRole}
        onSelectRole={() => {}}
        getRoleRules={(id) => mockRoleRules[id] ?? {}}
        onToggleAction={() => {}}
        changedCells={[]}
        dirtyRoleIds={new Set()}
        isDirty={false}
        isReviewModalOpen={false}
        onOpenReviewModal={() => {}}
        onDiscard={() => {}}
        onApply={() => {}}
        isApplying={false}
        canEditRoles={false}
        onOpenCreateModal={() => {}}
        onOpenEditModal={() => {}}
        onOpenDeleteModal={() => {}}
        onCreateRole={() => {}}
        onEditRole={() => {}}
        onDeleteRole={() => {}}
      />
    )

    expect(html).not.toContain('data-testid="role-create-button"')
    expect(html).not.toContain('data-testid="role-edit-button"')
    expect(html).not.toContain('data-testid="role-delete-button"')
  })
})
