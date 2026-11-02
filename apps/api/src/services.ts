import type { Database } from "@krew/db"
import { createAccessControlModule } from "@krew/feature-access-control/server"
import { createDepartmentModule } from "@krew/feature-department/server"
import { createUserModule } from "@krew/feature-user/server"
import { traced } from "@krew/infra/o11y"

/** Every service the controllers use, each wrapped in a span per method call. */
export const createServices = ({ db }: { db: Database }) => {
  const userModule = createUserModule(db)
  const departmentModule = createDepartmentModule(db)
  const accessControlModule = createAccessControlModule(db)

  return {
    users: traced(userModule.users, "UserService"),
    departments: traced(departmentModule.departments, "DepartmentService"),
    policy: traced(accessControlModule.policy, "PolicyService"),
    roles: traced(accessControlModule.roles, "RoleService"),
  }
}

export type Services = ReturnType<typeof createServices>
