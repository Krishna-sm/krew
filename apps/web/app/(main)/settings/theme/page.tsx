import type { Metadata } from "next"

import { ThemeSettingsPageContent } from "@/features/settings"

export const metadata: Metadata = {
  title: "Appearance | Krew",
}

export default function ThemeSettingsPage() {
  return <ThemeSettingsPageContent />
}
