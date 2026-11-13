export interface DesignationRecord {
  id: string
  name: string
  description: string | null
  departmentId: string | null
  createdAt: Date
  updatedAt: Date | null
  archivedAt: Date | null
  remark: string | null
}

export interface DesignationSummary extends DesignationRecord {
  headcount: number
}
