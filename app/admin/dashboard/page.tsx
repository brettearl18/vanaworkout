import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { 
  Users, 
  BookOpen, 
  Activity, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  Plus,
  ArrowRight,
  Calendar,
  Target,
  Zap
} from "lucide-react"

export default async function AdminDashboard() {
  const user = await requireAdmin()

  const [clients, programs, recentSessions, activeAssignments, thisWeekSessions] = await Promise.all([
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
    prisma.programAssignment.count({
      where: { status: "ACTIVE" },
    }),
    prisma.workoutSession.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ])

  const totalClients = clients.length
  const totalPrograms = programs.length
  const totalSessions = recentSessions.length
  const completedSessions = recentSessions.filter(s => s.status === "COMPLETED").length
  const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0

  return (
    <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
      {/* Hero Header Section */}
      <div className="bg-gradient-to-br from-[#1f1f1f] via-[#0d0d12] to-[#1f1f1f] text-white px-4 sm:px-6 py-12">
        <div className="container mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h1 className="text-[40px] font-semibold leading-[48px] mb-2">
                Welcome back, {user.name?.split(' ')[0] || 'Admin'}
              </h1>
              <p className="text-[16px] font-normal leading-[24px] opacity-90">
                Here's what's happening with your fitness programs today
              </p>
            </div>
            <Link href="/admin/programs/new">
              <Button 
                className="px-6 py-3 text-[16px] font-medium rounded-[12px] shadow-lg hover:shadow-xl transition-all flex items-center gap-2 group"
                style={{ 
                  backgroundColor: "#ffffff",
                  color: "#1f1f1f"
                }}
              >
                <Plus className="w-5 h-5" />
                Create Program
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 py-8 -mt-8">
        {/* Stats Grid - Modern Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {/* Total Clients Card */}
          <Card 
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden relative group"
            style={{ 
              backgroundColor: "#ffffff",
              borderRadius: "16px"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#007aff]/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-3 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Total Clients
                </CardTitle>
                <div className="p-2 rounded-[10px]" style={{ backgroundColor: "#007aff10" }}>
                  <Users className="w-5 h-5" style={{ color: "#007aff" }} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-[36px] font-semibold leading-[44px] mb-1" style={{ color: "#0d0d12" }}>
                {totalClients}
              </p>
              <Link href="/admin/clients">
                <Button 
                  variant="ghost" 
                  className="mt-4 text-[14px] font-medium p-0 h-auto hover:bg-transparent group"
                  style={{ color: "#007aff" }}
                >
                  View all clients
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Total Programs Card */}
          <Card 
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden relative group"
            style={{ 
              backgroundColor: "#ffffff",
              borderRadius: "16px"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00d261]/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-3 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Total Programs
                </CardTitle>
                <div className="p-2 rounded-[10px]" style={{ backgroundColor: "#00d26110" }}>
                  <BookOpen className="w-5 h-5" style={{ color: "#00d261" }} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-[36px] font-semibold leading-[44px] mb-1" style={{ color: "#0d0d12" }}>
                {totalPrograms}
              </p>
              <Link href="/admin/programs">
                <Button 
                  variant="ghost" 
                  className="mt-4 text-[14px] font-medium p-0 h-auto hover:bg-transparent group"
                  style={{ color: "#00d261" }}
                >
                  View all programs
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Active Assignments Card */}
          <Card 
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden relative group"
            style={{ 
              backgroundColor: "#ffffff",
              borderRadius: "16px"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#ff9900]/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-3 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Active Assignments
                </CardTitle>
                <div className="p-2 rounded-[10px]" style={{ backgroundColor: "#ff990010" }}>
                  <Target className="w-5 h-5" style={{ color: "#ff9900" }} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-[36px] font-semibold leading-[44px] mb-1" style={{ color: "#0d0d12" }}>
                {activeAssignments}
              </p>
              <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                Currently active
              </p>
            </CardContent>
          </Card>

          {/* Completion Rate Card */}
          <Card 
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden relative group"
            style={{ 
              backgroundColor: "#ffffff",
              borderRadius: "16px"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00d261]/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-3 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Completion Rate
                </CardTitle>
                <div className="p-2 rounded-[10px]" style={{ backgroundColor: "#00d26110" }}>
                  <CheckCircle2 className="w-5 h-5" style={{ color: "#00d261" }} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="text-[36px] font-semibold leading-[44px] mb-1" style={{ color: "#0d0d12" }}>
                {completionRate}%
              </p>
              <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                {completedSessions} of {totalSessions} sessions
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Row */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card className="border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-normal mb-1" style={{ color: "#666d80" }}>This Week</p>
                  <p className="text-[24px] font-semibold" style={{ color: "#0d0d12" }}>{thisWeekSessions}</p>
                  <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>Workout sessions</p>
                </div>
                <div className="p-3 rounded-[12px]" style={{ backgroundColor: "#007aff10" }}>
                  <Calendar className="w-6 h-6" style={{ color: "#007aff" }} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-normal mb-1" style={{ color: "#666d80" }}>Active Now</p>
                  <p className="text-[24px] font-semibold" style={{ color: "#0d0d12" }}>{activeAssignments}</p>
                  <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>Program assignments</p>
                </div>
                <div className="p-3 rounded-[12px]" style={{ backgroundColor: "#ff990010" }}>
                  <Zap className="w-6 h-6" style={{ color: "#ff9900" }} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-normal mb-1" style={{ color: "#666d80" }}>Growth</p>
                  <p className="text-[24px] font-semibold" style={{ color: "#0d0d12" }}>+12%</p>
                  <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>This month</p>
                </div>
                <div className="p-3 rounded-[12px]" style={{ backgroundColor: "#00d26110" }}>
                  <TrendingUp className="w-6 h-6" style={{ color: "#00d261" }} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Clients - Takes 2 columns */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-[24px] font-semibold leading-[32px] mb-1" style={{ color: "#0d0d12" }}>
                      Recent Clients
                    </CardTitle>
                    <CardDescription className="text-[14px] font-normal leading-[20px]" style={{ color: "#666d80" }}>
                      Latest client activity and progress
                    </CardDescription>
                  </div>
                  <Link href="/admin/clients">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-[14px] font-medium group"
                      style={{ color: "#007aff" }}
                    >
                      View all
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {clients.slice(0, 5).map((client, index) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between p-4 rounded-[12px] border border-[#e5e7eb] hover:border-[#007aff] hover:shadow-md transition-all group cursor-pointer"
                      style={{ backgroundColor: "#f9fafb" }}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div 
                          className="w-12 h-12 rounded-[12px] flex items-center justify-center font-semibold text-[16px]"
                          style={{ 
                            backgroundColor: "#007aff10",
                            color: "#007aff"
                          }}
                        >
                          {(client.name || client.email || "C")[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="text-[16px] font-semibold leading-[22px] mb-1" style={{ color: "#0d0d12" }}>
                            {client.name || client.email}
                          </p>
                          <p className="text-[14px] font-normal leading-[20px]" style={{ color: "#666d80" }}>
                            {client.assignments.length} active program{client.assignments.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                      <Link href={`/admin/clients/${client.id}`}>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-[14px] font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ color: "#007aff" }}
                        >
                          View
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {clients.length === 0 && (
                    <div className="text-center py-12">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
                      <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                        No clients yet
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Programs - Takes 1 column */}
          <div>
            <Card className="border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-[24px] font-semibold leading-[32px] mb-1" style={{ color: "#0d0d12" }}>
                      Recent Programs
                    </CardTitle>
                    <CardDescription className="text-[14px] font-normal leading-[20px]" style={{ color: "#666d80" }}>
                      Latest program updates
                    </CardDescription>
                  </div>
                  <Link href="/admin/programs">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-[14px] font-medium group"
                      style={{ color: "#00d261" }}
                    >
                      View all
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {programs.map((program) => (
                    <Link key={program.id} href={`/admin/programs/${program.id}`}>
                      <div
                        className="p-4 rounded-[12px] border border-[#e5e7eb] hover:border-[#00d261] hover:shadow-md transition-all cursor-pointer group"
                        style={{ backgroundColor: "#f9fafb" }}
                      >
                        <p className="text-[16px] font-semibold leading-[22px] mb-2" style={{ color: "#0d0d12" }}>
                          {program.title}
                        </p>
                        <div className="flex items-center gap-4 text-[12px] font-normal" style={{ color: "#666d80" }}>
                          <span className="flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            {program.assignments.length} active
                          </span>
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            {program.workoutTemplates.length} workouts
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                  {programs.length === 0 && (
                    <div className="text-center py-12">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
                      <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                        No programs yet
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
