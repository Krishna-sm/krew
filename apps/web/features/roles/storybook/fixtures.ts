import {
  GRANT_ALL,
  type RoleSummaryResponse,
  type RuleSet,
} from "@krew/contracts-access-control"

export const mockRoles: RoleSummaryResponse[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "super_admin",
    locked: true,
    memberCount: 1,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "admin",
    locked: false,
    memberCount: 3,
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    name: "manager",
    locked: false,
    memberCount: 8,
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    name: "employee",
    locked: false,
    memberCount: 42,
  },
]

export const mockRoleRules: Record<string, RuleSet> = {
  "00000000-0000-4000-8000-000000000001": GRANT_ALL,
  "00000000-0000-4000-8000-000000000002": {
    departments: {
      view: ["all"],
      create: ["all"],
      edit: ["all"],
      archive: ["all"],
      transfer_members: ["all"],
    },
    designations: {
      view: ["all"],
      create: ["all"],
      edit: ["all"],
      archive: ["all"],
    },
    roles: {
      view: ["all"],
    },
  },
  "00000000-0000-4000-8000-000000000003": {
    departments: {
      view: ["all"],
    },
    designations: {
      view: ["all"],
    },
  },
  "00000000-0000-4000-8000-000000000004": {
    departments: {
      view: ["all"],
    },
    designations: {
      view: ["all"],
    },
  },
}
