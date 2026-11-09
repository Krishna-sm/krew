import { sql } from "drizzle-orm"
import type { Database } from "../index"
import { department } from "../schema/department"
import { designation } from "../schema/designation"

export const RAW_DEPARTMENT_NAMES: string[] = [
  "Engineering",
  "Quality Assurance",
  "Product Management",
  "Product Design",
  "User Experience",
  "Information Technology",
  "DevOps Infrastructure",
  "Cloud Platform",
  "Cyber Security",
  "Data Engineering",
  "Data Science AI",
  "Machine Learning",
  "Business Intelligence",
  "System Architecture",
  "Frontend Development",
  "Backend Development",
  "Mobile Engineering",
  "Site Reliability",
  "Database Administration",
  "Network Engineering",
  "Technical Support",
  "Customer Support",
  "Customer Success",
  "Solutions Engineering",
  "Implementation Services",
  "Professional Services",
  "Enterprise Sales",
  "Mid-Market Sales",
  "SMB Sales",
  "Sales Operations",
  "Business Development",
  "Channel Partnerships",
  "Account Management",
  "Inbound Sales",
  "Outbound Sales",
  "Growth Marketing",
  "Digital Marketing",
  "Brand Strategy",
  "Content Marketing",
  "Product Marketing",
  "Social Media",
  "Public Relations",
  "Communications",
  "Event Marketing",
  "SEO Strategy",
  "Performance Marketing",
  "Human Resources",
  "Talent Acquisition",
  "People Operations",
  "Learning Development",
  "Compensation Benefits",
  "Employee Experience",
  "Workplace Operations",
  "Finance Accounting",
  "Financial Planning",
  "Treasury Risk",
  "Internal Audit",
  "Corporate Tax",
  "Payroll Operations",
  "Accounts Payable",
  "Accounts Receivable",
  "Revenue Operations",
  "Legal Compliance",
  "Corporate Governance",
  "Privacy Trust",
  "Regulatory Affairs",
  "Intellectual Property",
  "Contract Management",
  "Facilities Real Estate",
  "Procurement Sourcing",
  "Supply Chain",
  "Logistics Fulfillment",
  "Inventory Management",
  "Vendor Management",
  "Corporate Strategy",
  "Mergers Acquisitions",
  "Investor Relations",
  "Executive Operations",
  "General Administration",
  "Office Management",
  "Health and Safety",
  "Sustainability ESG",
  "Community Management",
  "Developer Relations",
  "Technical Writing",
  "Knowledge Management",
  "Localization",
  "Research Development",
  "Innovation Lab",
  "Hardware Engineering",
  "Embedded Systems",
  "Firmware Engineering",
  "IoT Solutions",
  "Telecommunications",
  "Audio Video Production",
  "Creative Studio",
  "Graphic Design",
  "Animation 3D",
  "Video Production",
  "Copywriting",
  "Market Research",
  "Competitive Intelligence",
  "Analytics Engineering",
  "Operations Excellence",
  "Change Management",
  "Security Operations",
  "Incident Response",
  "Threat Intelligence",
  "Compliance Audit",
  "Global Logistics",
]

export const RAW_DESIGNATION_NAMES: string[] = [
  "Junior Software Engineer",
  "Software Engineer",
  "Senior Software Engineer",
  "Staff Software Engineer",
  "Principal Software Engineer",
  "Lead Architect",
  "Engineering Manager",
  "Senior Engineering Manager",
  "Director of Engineering",
  "VP of Engineering",
  "Chief Technology Officer",
  "Junior QA Engineer",
  "QA Engineer",
  "Senior QA Engineer",
  "QA Automation Lead",
  "QA Manager",
  "Junior Product Manager",
  "Product Manager",
  "Senior Product Manager",
  "Group Product Manager",
  "Director of Product",
  "VP of Product",
  "Chief Product Officer",
  "UI UX Designer",
  "Senior UI UX Designer",
  "Lead Product Designer",
  "Head of Design",
  "Design Systems Lead",
  "Junior DevOps Engineer",
  "DevOps Engineer",
  "Senior DevOps Engineer",
  "Site Reliability Engineer",
  "Cloud Solutions Architect",
  "Infrastructure Architect",
  "Junior Data Engineer",
  "Data Engineer",
  "Senior Data Engineer",
  "Lead Data Architect",
  "Data Scientist",
  "Senior Data Scientist",
  "Machine Learning Engineer",
  "Lead AI Scientist",
  "Database Administrator",
  "Senior DBA",
  "Security Analyst",
  "Senior Security Analyst",
  "Security Engineer",
  "Chief Information Security Officer",
  "IT Support Specialist",
  "Senior IT Support Specialist",
  "Systems Administrator",
  "IT Operations Manager",
  "Customer Support Representative",
  "Senior Customer Support Rep",
  "Customer Support Lead",
  "Customer Support Manager",
  "Customer Success Manager",
  "Senior Customer Success Manager",
  "Director of Customer Success",
  "Solutions Architect",
  "Senior Solutions Architect",
  "Implementation Specialist",
  "Professional Services Lead",
  "Sales Development Rep",
  "Senior Sales Dev Rep",
  "Account Executive",
  "Senior Account Executive",
  "Enterprise Account Exec",
  "Sales Director",
  "VP of Sales",
  "Chief Revenue Officer",
  "Account Manager",
  "Senior Account Manager",
  "Partnership Manager",
  "Business Development Exec",
  "Marketing Associate",
  "Marketing Manager",
  "Senior Marketing Manager",
  "Content Strategist",
  "SEO Specialist",
  "Growth Marketer",
  "Social Media Specialist",
  "PR Communications Lead",
  "Director of Marketing",
  "Chief Marketing Officer",
  "HR Associate",
  "HR Generalist",
  "Senior HR Generalist",
  "HR Business Partner",
  "Talent Acquisition Specialist",
  "Senior Technical Recruiter",
  "People Operations Lead",
  "Director of People",
  "Chief People Officer",
  "Staff Accountant",
  "Senior Accountant",
  "Accounting Manager",
  "Financial Analyst",
  "Senior Financial Analyst",
  "Finance Controller",
  "Director of Finance",
  "Chief Financial Officer",
  "Legal Counsel",
  "Senior Legal Counsel",
  "General Counsel",
  "Compliance Specialist",
  "Procurement Specialist",
  "Operations Coordinator",
  "Director of Operations",
  "Chief Operating Officer",
]

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 100)
}

export interface SeedFiltersResult {
  departmentsCreated: number
  departmentsTotal: number
  designationsCreated: number
  designationsTotal: number
}

export async function seedDepartmentsAndDesignations(
  db: Database
): Promise<SeedFiltersResult> {
  // 1. Fetch existing departments to avoid name / code / slug conflicts
  const existingDepartments = await db
    .select({
      name: sql<string>`lower(${department.name})`,
      code: sql<string>`lower(${department.code})`,
      slug: sql<string>`lower(${department.slug})`,
    })
    .from(department)

  const existingDeptNames = new Set(existingDepartments.map((d) => d.name))
  const existingDeptCodes = new Set(existingDepartments.map((d) => d.code))
  const existingDeptSlugs = new Set(existingDepartments.map((d) => d.slug))

  const newDeptValues: Array<{
    name: string
    code: string
    slug: string
    description: string
  }> = []

  RAW_DEPARTMENT_NAMES.forEach((name, index) => {
    const lowerName = name.toLowerCase()
    const code = `D${String(index + 1).padStart(3, "0")}`.toLowerCase()
    const slug = generateSlug(name)

    if (
      !existingDeptNames.has(lowerName) &&
      !existingDeptCodes.has(code) &&
      !existingDeptSlugs.has(slug)
    ) {
      existingDeptNames.add(lowerName)
      existingDeptCodes.add(code)
      existingDeptSlugs.add(slug)

      newDeptValues.push({
        name,
        code: `D${String(index + 1).padStart(3, "0")}`,
        slug,
        description: `${name} department for testing and operations.`,
      })
    }
  })

  if (newDeptValues.length > 0) {
    // Insert in chunks of 50
    for (let i = 0; i < newDeptValues.length; i += 50) {
      const chunk = newDeptValues.slice(i, i + 50)
      await db.insert(department).values(chunk).onConflictDoNothing()
    }
  }

  // 2. Fetch existing designations to avoid name conflicts
  const existingDesignations = await db
    .select({
      name: sql<string>`lower(${designation.name})`,
    })
    .from(designation)

  const existingDesigNames = new Set(existingDesignations.map((d) => d.name))

  const newDesigValues: Array<{
    name: string
    description: string
  }> = []

  RAW_DESIGNATION_NAMES.forEach((name) => {
    const lowerName = name.toLowerCase()
    if (!existingDesigNames.has(lowerName)) {
      existingDesigNames.add(lowerName)
      newDesigValues.push({
        name,
        description: `${name} role within the organization.`,
      })
    }
  })

  if (newDesigValues.length > 0) {
    for (let i = 0; i < newDesigValues.length; i += 50) {
      const chunk = newDesigValues.slice(i, i + 50)
      await db.insert(designation).values(chunk).onConflictDoNothing()
    }
  }

  // 3. Get total counts
  const [deptCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(department)
  const [desigCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(designation)

  return {
    departmentsCreated: newDeptValues.length,
    departmentsTotal: deptCountRow?.count ?? 0,
    designationsCreated: newDesigValues.length,
    designationsTotal: desigCountRow?.count ?? 0,
  }
}
