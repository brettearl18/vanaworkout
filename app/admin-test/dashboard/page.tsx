import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function AdminDashboard() {
  // requireAdmin is called in layout, so we don't need to call it again
  // But we'll keep it for extra safety
  const user = await requireAdmin()

  const [clients, programs, recentSessions] = await Promise.all([
    prisma.user.findMany({
      where: { role: "CLIENT" },
      include: {
        clientProfile: true,
        assignments: {
          where: { status: "ACTIVE" },
          include: { program: true },
        },
      },
      take: 10,
    }),
    prisma.program.findMany({
      include: {
        workoutTemplates: true,
        assignments: {
          where: { status: "ACTIVE" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.workoutSession.findMany({
      include: {
        client: { select: { name: true, email: true } },
        workoutTemplate: true,
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Link href="/admin/programs/new">
          <Button>Create Program</Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Clients</CardTitle>
            <CardDescription>Active clients in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{clients.length}</p>
            <Link href="/admin/clients">
              <Button variant="outline" className="mt-4 w-full">
                View All Clients
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Programs</CardTitle>
            <CardDescription>Programs created</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{programs.length}</p>
            <Link href="/admin/programs">
              <Button variant="outline" className="mt-4 w-full">
                View All Programs
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
            <CardDescription>Latest workout sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{recentSessions.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {clients.slice(0, 5).map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">{client.name || client.email}</p>
                    <p className="text-sm text-gray-500">
                      {client.assignments.length} active program(s)
                    </p>
                  </div>
                  <Link href={`/admin/clients/${client.id}`}>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Programs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {programs.map((program) => (
                <div
                  key={program.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium">{program.title}</p>
                    <p className="text-sm text-gray-500">
                      {program.assignments.length} active assignment(s)
                    </p>
                  </div>
                  <Link href={`/admin/programs/${program.id}`}>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

