import { Navbar } from "@/components/app/navbar"
import { Toaster } from "@/components/ui/toaster"
import { requireAdmin } from "@/lib/auth"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireAdmin()
  
  return (
    <>
      <Navbar userRole="ADMIN" userName={user.name} />
      <main className="min-h-screen bg-gradient-bg-light">{children}</main>
      <Toaster />
    </>
  )
}

