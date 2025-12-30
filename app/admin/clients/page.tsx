import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { User, Mail, BookOpen, ArrowRight, Users } from "lucide-react"

export default async function ClientsPage() {
  const user = await getCurrentUser()
  
  if (!user || user.role !== "ADMIN") {
    redirect("/login")
    return null
  }

  const clients = await prisma.user.findMany({
    where: { role: "CLIENT" },
    include: {
      clientProfile: true,
      assignments: {
        where: { status: "ACTIVE" },
        include: { program: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.1] mb-2" style={{ color: "#0d0d12" }}>
            Clients
          </h1>
          <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>
            Manage your clients and their workout programs
          </p>
        </div>

        {clients.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {clients.map((client) => (
              <Card
                key={client.id}
                className="border-0 shadow-md rounded-[16px] overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
                style={{ backgroundColor: "#ffffff" }}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}>
                      <User className="w-6 h-6" />
                    </div>
                    <Link href={`/admin/clients/${client.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[14px] font-medium rounded-[8px] text-[#007aff] hover:bg-[#e0f0ff]"
                      >
                        View <ArrowRight className="ml-1 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                  <CardTitle className="text-[20px] font-medium leading-[26px] mb-1" style={{ color: "#0d0d12" }}>
                    {client.name || client.email.split("@")[0]}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Mail className="w-4 h-4" style={{ color: "#666d80" }} />
                    <CardDescription className="text-[14px] font-normal leading-[20px]" style={{ color: "#666d80" }}>
                      {client.email}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  {client.assignments.length > 0 ? (
                    <div className="pt-4 border-t border-[#e5e7eb]">
                      <div className="flex items-center gap-2 mb-3">
                        <BookOpen className="w-4 h-4" style={{ color: "#666d80" }} />
                        <p className="text-[12px] font-medium uppercase tracking-wide" style={{ color: "#666d80" }}>
                          Active Programs
                        </p>
                      </div>
                      <div className="space-y-2">
                        {client.assignments.map((assignment) => (
                          <div
                            key={assignment.id}
                            className="px-3 py-2 rounded-[8px]"
                            style={{ backgroundColor: "rgba(16, 185, 129, 0.1)" }}
                          >
                            <p className="text-[14px] font-medium" style={{ color: "#10b981" }}>
                              {assignment.program.title}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-[#e5e7eb]">
                      <p className="text-[14px] font-normal text-center py-2" style={{ color: "#666d80" }}>
                        No active programs
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card
            className="border-0 shadow-md rounded-[16px] text-center py-12"
            style={{ backgroundColor: "#ffffff" }}
          >
            <CardContent>
              <Users className="w-16 h-16 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
              <CardTitle className="text-[20px] font-medium mb-2" style={{ color: "#0d0d12" }}>
                No clients yet
              </CardTitle>
              <CardDescription className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                Clients will appear here once they sign up
              </CardDescription>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
