import { requireClient } from "@/lib/auth"
import { Navbar } from "@/components/app/navbar"
import { Toaster } from "@/components/ui/toaster"
import { ClientLayoutScripts } from "../client-layout"

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireClient()

  return (
    <>
      <ClientLayoutScripts />
      <Navbar userRole="CLIENT" userName={user.name || user.email} />
      <main className="min-h-screen bg-gradient-bg-light">{children}</main>
      <Toaster />
    </>
  )
}

