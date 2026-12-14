import type { Database } from "@krew/db"
import { createAccessControlModule } from "@krew/feature-access-control/server"
import {
  createAppReleaseModule,
  type ReleaseProvider,
} from "@krew/feature-app-release/server"
import { createDepartmentModule } from "@krew/feature-department/server"
import { createDesignationModule } from "@krew/feature-designation/server"
import { createHolidayModule } from "@krew/feature-holiday/server"
import { createShiftModule } from "@krew/feature-shift/server"
import { createThemeModule } from "@krew/feature-theme/server"
import { createUserModule } from "@krew/feature-user/server"
import { traced } from "@krew/infra/o11y"

/** Every service the controllers use, each wrapped in a span per method call. */
export const createServices = ({
  db,
  releaseProvider,
}: {
  db: Database
  releaseProvider: ReleaseProvider
}) => {
  const userModule = createUserModule(db)
  const departmentModule = createDepartmentModule(db)
  const designationModule = createDesignationModule(db)
  const holidayModule = createHolidayModule(db)
  const shiftModule = createShiftModule(db, {
    holidayProvider: holidayModule.holidays,
    workPolicyProvider: holidayModule.holidays,
  })
  const accessControlModule = createAccessControlModule(db)
  const appReleaseModule = createAppReleaseModule(releaseProvider)
  const themeModule = createThemeModule(db)

  return {
    users: traced(userModule.users, "UserService"),
    departments: traced(departmentModule.departments, "DepartmentService"),
    designations: traced(designationModule.designations, "DesignationService"),
    holidays: traced(holidayModule.holidays, "HolidayService"),
    shifts: traced(shiftModule.shifts, "ShiftService"),
    policy: traced(accessControlModule.policy, "PolicyService"),
    roles: traced(accessControlModule.roles, "RoleService"),
    appReleases: traced(appReleaseModule.appReleases, "AppReleaseService"),
    themes: traced(themeModule.themes, "ThemeService"),
  }
}

export type Services = ReturnType<typeof createServices>
