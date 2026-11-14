import type { Database } from "@krew/db"

import { DrizzleComplaintRepository } from "./complaint/repositories/drizzle-complaint-repository"
import { ComplaintService } from "./complaint/services/complaint-service"

export function createCommunityModule(db: Database) {
  const complaintRepository = new DrizzleComplaintRepository(db)
  return {
    complaints: new ComplaintService(complaintRepository),
  }
}

export type CommunityModule = ReturnType<typeof createCommunityModule>

export * from "./complaint"
