import type { Database } from "@krew/db"

import { DrizzleThemeRepository } from "./repositories/drizzle-theme-repository"
import { ThemeService } from "./services/theme-service"

export function createThemeModule(db: Database) {
  const themes = new DrizzleThemeRepository(db)
  return {
    themes: new ThemeService(themes),
  }
}
