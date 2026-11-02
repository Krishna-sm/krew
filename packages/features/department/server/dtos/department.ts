export interface DepartmentRecord {
  id: string
  name: string
  code: string
  slug: string
  description: string | null
  leadId: string | null
  createdAt: Date
  updatedAt: Date | null
  archivedAt: Date | null
  remark: string | null
}

export interface DepartmentLead {
  id: string
  name: string
  email: string
  image: string | null
}

export interface DepartmentSummary extends DepartmentRecord {
  memberCount: number
  lead: DepartmentLead | null
}

export interface DepartmentMember {
  id: string
  name: string
  email: string
  image: string | null
  role: string
}
