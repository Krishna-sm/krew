import type { BadgeVariant } from "@krew/ui-shared/badge"

export type AttendanceStatus = "present" | "late" | "absent" | "on-leave"

export interface Employee {
  id: string
  name: string
  team: string
  status: AttendanceStatus
  checkIn: string | null
}

export const ATTENDANCE_BADGE: Record<
  AttendanceStatus,
  { variant: BadgeVariant; label: string }
> = {
  present: { variant: "success", label: "Present" },
  late: { variant: "warning", label: "Late" },
  absent: { variant: "danger", label: "Absent" },
  "on-leave": { variant: "info", label: "On leave" },
}

const FIRST_NAMES = [
  "Priya",
  "Arjun",
  "Meera",
  "Rahul",
  "Ananya",
  "Vikram",
  "Sneha",
  "Karan",
  "Divya",
  "Rohan",
  "Aisha",
  "Nikhil",
  "Kavya",
  "Siddharth",
  "Ishita",
  "Aditya",
  "Neha",
  "Farhan",
  "Pooja",
  "Manish",
]
const LAST_NAMES = [
  "Raman",
  "Mehta",
  "Iyer",
  "Sharma",
  "Nair",
  "Kapoor",
  "Reddy",
  "Gupta",
  "Menon",
  "Joshi",
  "Khan",
  "Das",
  "Pillai",
  "Bose",
  "Verma",
  "Rao",
  "Chatterjee",
  "Singh",
  "Banerjee",
  "Kulkarni",
]
const TEAMS = ["Engineering", "Design", "Sales", "Finance", "People Ops"]
const STATUSES: AttendanceStatus[] = [
  "present",
  "present",
  "present",
  "late",
  "present",
  "on-leave",
  "present",
  "absent",
]

export function makeEmployees(count: number): Employee[] {
  return Array.from({ length: count }, (_, i) => {
    const status = STATUSES[i % STATUSES.length] ?? "present"
    const minutes = (i * 7) % 60
    return {
      id: `EMP-${String(i + 1).padStart(4, "0")}`,
      name: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length]}`,
      team: TEAMS[i % TEAMS.length] ?? "Engineering",
      status,
      checkIn:
        status === "present"
          ? `09:${String(minutes % 30).padStart(2, "0")}`
          : status === "late"
            ? `10:${String(minutes).padStart(2, "0")}`
            : null,
    }
  })
}
