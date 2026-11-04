import type { Database } from "@krew/db"
import { createAccessControlModule } from "@krew/feature-access-control/server"
import { createDepartmentModule } from "@krew/feature-department/server"
import { createDesignationModule } from "@krew/feature-designation/server"
import { createUserModule } from "@krew/feature-user/server"
import { traced } from "@krew/infra/o11y"

/** Every service the controllers use, each wrapped in a span per method call. */
export const createServices = ({ db }: { db: Database }) => {
  const userModule = createUserModule(db)
  const departmentModule = createDepartmentModule(db)
  const designationModule = createDesignationModule(db)
  const accessControlModule = createAccessControlModule(db)

  return {
    users: traced(userModule.users, "UserService"),
    departments: traced(departmentModule.departments, "DepartmentService"),
    designations: traced(designationModule.designations, "DesignationService"),
    policy: traced(accessControlModule.policy, "PolicyService"),
    roles: traced(accessControlModule.roles, "RoleService"),
  }
}

export type Services = ReturnType<typeof createServices>
