import type { Metadata } from "next"

import { CalendarPageContent } from "@/features/calendar"

export const metadata: Metadata = {
  title: "Work Calendar & Holidays | Krew",
}

export default function CalendarSettingsPage() {
  return <CalendarPageContent />
}
