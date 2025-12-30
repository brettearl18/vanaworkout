import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AssignProgramDialog } from "@/components/app/assign-program-dialog"
import { 
  ArrowLeft, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Target, 
  TrendingUp,
  Activity,
  User,
  Mail,
  Award,
  BarChart3,
  ArrowRight,
  Zap,
  BookOpen
} from "lucide-react"
import { format } from "date-fns"
import { calculateTotalVolume, getWorkoutStreak, findPersonalRecords, type WorkoutSessionWithLogs } from "@/lib/utils/progress"

export default async function ClientDetailPage({
  params,
}: {
  params: { id: string }
}) {
  await requireAdmin()

  const client = await prisma.user.findUnique({
    where: { id: params.id, role: "CLIENT" },
    include: {
      clientProfile: true,
      assignments: {
        include: {
          program: true,
        },
        orderBy: { createdAt: "desc" },
      },
      workoutSessions: {
        include: {
          workoutTemplate: true,
          setLogs: true,
        },
        orderBy: { date: "desc" },
      },
      checkIns: {
        orderBy: { date: "desc" },
        take: 30,
      },
    },
  })

  if (!client) {
    notFound()
  }

  const availablePrograms = await prisma.program.findMany({
    orderBy: { createdAt: "desc" },
  })

  // Calculate statistics
  const allSessions = client.workoutSessions
  const completedSessions = allSessions.filter(s => s.status === "COMPLETED")
  const totalWorkouts = completedSessions.length
  const totalSessions = allSessions.length
  const completionRate = totalSessions > 0 ? Math.round((completedSessions.length / totalSessions) * 100) : 0
  
  // Calculate volume and stats from completed workouts
  const totalVolume = calculateTotalVolume(completedSessions as WorkoutSessionWithLogs[])
  const workoutStreak = getWorkoutStreak(completedSessions as WorkoutSessionWithLogs[])
  const personalRecords = findPersonalRecords(completedSessions as WorkoutSessionWithLogs[])
  
  // Recent activity
  const recentWorkouts = allSessions.slice(0, 10)
  const activeAssignments = client.assignments.filter(a => a.status === "ACTIVE")
  
  // This week's sessions
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const thisWeekSessions = allSessions.filter(s => new Date(s.date) >= oneWeekAgo)
  
  // Latest check-in
  const latestCheckIn = client.checkIns[0]

  return (
    <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
      {/* Hero Header */}
      <div
        className="relative py-12 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #1f1f1f 0%, #0d0d12 100%)",
          color: "#ffffff",
          borderRadius: "0 0 24px 24px"
        }}
      >
        <div className="relative z-10 max-w-7xl mx-auto">
        <Link href="/admin/clients">
            <Button
              variant="ghost"
              className="mb-6 text-white hover:bg-white/10"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Clients
            </Button>
        </Link>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-[24px]"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.2)", color: "#ffffff" }}
              >
                {client.name ? client.name.charAt(0).toUpperCase() : client.email.charAt(0).toUpperCase()}
      </div>
        <div>
                <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.1] mb-2">
                  {client.name || "Client"}
                </h1>
                <div className="flex items-center gap-4 text-[14px] opacity-90">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {client.email}
                  </div>
                  {client.clientProfile?.goals && (
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      {client.clientProfile.goals}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <AssignProgramDialog 
              clientId={client.id} 
              programs={availablePrograms}
              existingAssignments={client.assignments}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 -mt-8 relative z-20">
        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {/* Total Workouts */}
          <Card
            className="border-0 shadow-xl rounded-[16px] overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
            style={{ backgroundColor: "#ffffff" }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Total Workouts
                </CardTitle>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}>
                  <Activity className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[36px] font-bold leading-[44px]" style={{ color: "#0d0d12" }}>
                {totalWorkouts}
              </p>
              <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                {completedSessions.length} completed
              </p>
            </div>
          </Card>

          {/* Completion Rate */}
          <Card
            className="border-0 shadow-xl rounded-[16px] overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
            style={{ backgroundColor: "#ffffff" }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Completion Rate
                </CardTitle>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(0, 210, 97, 0.1)", color: "#00d261" }}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[36px] font-bold leading-[44px]" style={{ color: "#0d0d12" }}>
                {completionRate}%
              </p>
              <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                {completedSessions.length} of {totalSessions} sessions
              </p>
            </div>
          </Card>

          {/* Active Programs */}
          <Card
            className="border-0 shadow-xl rounded-[16px] overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
            style={{ backgroundColor: "#ffffff" }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  Active Programs
                </CardTitle>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(255, 153, 0, 0.1)", color: "#ff9900" }}>
                  <Target className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[36px] font-bold leading-[44px]" style={{ color: "#0d0d12" }}>
                {activeAssignments.length}
              </p>
              <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                Currently assigned
              </p>
            </div>
          </Card>

          {/* This Week */}
          <Card
            className="border-0 shadow-xl rounded-[16px] overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
            style={{ backgroundColor: "#ffffff" }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                  This Week
                </CardTitle>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}>
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[36px] font-bold leading-[44px]" style={{ color: "#0d0d12" }}>
                {thisWeekSessions.length}
              </p>
              <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                Workout sessions
              </p>
            </div>
          </Card>
        </div>

        {/* Secondary Stats */}
        {totalVolume > 0 && (
          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card
              className="border-0 shadow-md rounded-[16px] overflow-hidden"
              style={{ backgroundColor: "#ffffff" }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                    Total Volume
                  </CardTitle>
                  <TrendingUp className="w-5 h-5" style={{ color: "#007aff" }} />
                </div>
                <p className="text-[24px] font-bold leading-[32px]" style={{ color: "#0d0d12" }}>
                  {totalVolume.toLocaleString()} kg
                </p>
                <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                  Lifetime total
                </p>
              </div>
            </Card>

            <Card
              className="border-0 shadow-md rounded-[16px] overflow-hidden"
              style={{ backgroundColor: "#ffffff" }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                    Current Streak
                  </CardTitle>
                  <Zap className="w-5 h-5" style={{ color: "#ff9900" }} />
                </div>
                <p className="text-[24px] font-bold leading-[32px]" style={{ color: "#0d0d12" }}>
                  {workoutStreak} days
                </p>
                <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                  Consecutive workouts
                </p>
              </div>
            </Card>

            <Card
              className="border-0 shadow-md rounded-[16px] overflow-hidden"
              style={{ backgroundColor: "#ffffff" }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <CardTitle className="text-[14px] font-medium leading-[20px]" style={{ color: "#666d80" }}>
                    Personal Records
                  </CardTitle>
                  <Award className="w-5 h-5" style={{ color: "#00d261" }} />
                </div>
                <p className="text-[24px] font-bold leading-[32px]" style={{ color: "#0d0d12" }}>
                  {personalRecords.length}
                </p>
                <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                  PRs achieved
                </p>
              </div>
            </Card>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Program Assignments */}
          <Card
            className="lg:col-span-2 border-0 shadow-md rounded-[16px]"
            style={{ backgroundColor: "#ffffff" }}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-[20px] font-medium leading-[26px]" style={{ color: "#0d0d12" }}>
                  Program Assignments
                </CardTitle>
                <CardDescription className="text-[14px] font-normal leading-[24px]" style={{ color: "#666d80" }}>
                  Active and past program assignments
                </CardDescription>
              </div>
          </CardHeader>
          <CardContent>
            {client.assignments.length > 0 ? (
                <div className="space-y-4">
                {client.assignments.map((assignment) => (
                  <div
                    key={assignment.id}
                      className="flex items-center justify-between p-4 rounded-[12px] border border-[#e5e7eb] hover:border-[#007aff] hover:shadow-sm transition-all"
                      style={{ backgroundColor: assignment.status === "ACTIVE" ? "#f9fafb" : "#ffffff" }}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div
                          className={`w-12 h-12 rounded-[10px] flex items-center justify-center font-semibold text-[16px] ${
                            assignment.status === "ACTIVE" 
                              ? "bg-[rgba(0,122,255,0.1)] text-[#007aff]"
                              : "bg-[rgba(166,166,166,0.1)] text-[#666d80]"
                          }`}
                        >
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <p className="text-[16px] font-medium leading-[20.8px]" style={{ color: "#0d0d12" }}>
                            {assignment.program.title}
                          </p>
                          <div className="flex items-center gap-4 mt-1">
                            <span
                              className={`px-2 py-1 rounded-[6px] text-[12px] font-medium ${
                                assignment.status === "ACTIVE"
                                  ? "bg-[rgba(0,210,97,0.1)] text-[#00d261]"
                                  : assignment.status === "PAUSED"
                                  ? "bg-[rgba(255,153,0,0.1)] text-[#ff9900]"
                                  : "bg-[rgba(166,166,166,0.1)] text-[#666d80]"
                              }`}
                            >
                              {assignment.status}
                            </span>
                            <span className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                              Started {format(new Date(assignment.startDate), "MMM d, yyyy")}
                            </span>
                          </div>
                        </div>
                    </div>
                    <Link href={`/admin/programs/${assignment.programId}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[14px] font-medium rounded-[8px] text-[#007aff] hover:bg-[#e0f0ff]"
                        >
                          View <ArrowRight className="ml-1 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
                <div className="text-center py-12">
                  <Target className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
                  <p className="text-[14px] font-normal mb-2" style={{ color: "#0d0d12" }}>No program assignments</p>
                  <p className="text-[12px] font-normal" style={{ color: "#666d80" }}>Assign a program to get started</p>
                </div>
            )}
          </CardContent>
        </Card>

          {/* Quick Info */}
          <Card
            className="border-0 shadow-md rounded-[16px]"
            style={{ backgroundColor: "#ffffff" }}
          >
          <CardHeader>
              <CardTitle className="text-[20px] font-medium leading-[26px]" style={{ color: "#0d0d12" }}>
                Quick Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Latest Check-In */}
              {latestCheckIn && (
                <div className="p-4 rounded-[12px] border border-[#e5e7eb]" style={{ backgroundColor: "#f9fafb" }}>
                  <p className="text-[12px] font-medium mb-2" style={{ color: "#666d80" }}>Latest Check-In</p>
                  <p className="text-[14px] font-normal mb-2" style={{ color: "#0d0d12" }}>
                    {format(new Date(latestCheckIn.date), "MMM d, yyyy")}
                  </p>
                  <div className="space-y-1">
                    {latestCheckIn.weight && (
                      <p className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                        Weight: {latestCheckIn.weight} kg
                      </p>
                    )}
                    {latestCheckIn.steps && (
                      <p className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                        Steps: {latestCheckIn.steps.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Client Profile Info */}
              {client.clientProfile && (
                <div className="p-4 rounded-[12px] border border-[#e5e7eb]" style={{ backgroundColor: "#f9fafb" }}>
                  <p className="text-[12px] font-medium mb-2" style={{ color: "#666d80" }}>Client Profile</p>
                  {client.clientProfile.goals && (
                    <p className="text-[14px] font-normal" style={{ color: "#0d0d12" }}>
                      Goal: {client.clientProfile.goals}
                    </p>
                  )}
                  <p className="text-[12px] font-normal mt-2" style={{ color: "#666d80" }}>
                    Member since {format(new Date(client.createdAt), "MMM yyyy")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2 mt-8">
          {/* Recent Workouts */}
          <Card
            className="border-0 shadow-md rounded-[16px]"
            style={{ backgroundColor: "#ffffff" }}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-[20px] font-medium leading-[26px]" style={{ color: "#0d0d12" }}>
                  Recent Workouts
                </CardTitle>
                <CardDescription className="text-[14px] font-normal leading-[24px]" style={{ color: "#666d80" }}>
                  Latest workout sessions
                </CardDescription>
              </div>
              <Link href={`/client/progress`}>
                <Button variant="ghost" className="text-[14px] font-medium text-[#007aff] hover:bg-[#e0f0ff]">
                  View all <ArrowRight className="ml-1 w-4 h-4" />
                </Button>
              </Link>
          </CardHeader>
          <CardContent>
              {recentWorkouts.length > 0 ? (
                <div className="space-y-3">
                  {recentWorkouts.map((session) => (
                  <div
                    key={session.id}
                      className="flex items-center justify-between p-4 rounded-[12px] border border-[#e5e7eb] hover:border-[#007aff] hover:shadow-sm transition-all"
                      style={{ backgroundColor: "#f9fafb" }}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            session.status === "COMPLETED"
                              ? "bg-[rgba(0,210,97,0.1)] text-[#00d261]"
                              : session.status === "IN_PROGRESS"
                              ? "bg-[rgba(255,153,0,0.1)] text-[#ff9900]"
                              : "bg-[rgba(166,166,166,0.1)] text-[#666d80]"
                          }`}
                        >
                          {session.status === "COMPLETED" ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : session.status === "IN_PROGRESS" ? (
                            <Clock className="w-5 h-5" />
                          ) : (
                            <Calendar className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-[16px] font-medium leading-[20.8px]" style={{ color: "#0d0d12" }}>
                        {session.workoutTemplate.name}
                      </p>
                          <div className="flex items-center gap-3 mt-1">
                            <span
                              className={`px-2 py-1 rounded-[6px] text-[12px] font-medium ${
                                session.status === "COMPLETED"
                                  ? "bg-[rgba(0,210,97,0.1)] text-[#00d261]"
                                  : session.status === "IN_PROGRESS"
                                  ? "bg-[rgba(255,153,0,0.1)] text-[#ff9900]"
                                  : "bg-[rgba(166,166,166,0.1)] text-[#666d80]"
                              }`}
                            >
                              {session.status.replace("_", " ")}
                            </span>
                            <span className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                              {format(new Date(session.date), "MMM d, yyyy")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
                  <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>No workout sessions yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Check-Ins */}
          <Card
            className="border-0 shadow-md rounded-[16px]"
            style={{ backgroundColor: "#ffffff" }}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-[20px] font-medium leading-[26px]" style={{ color: "#0d0d12" }}>
                  Check-Ins
                </CardTitle>
                <CardDescription className="text-[14px] font-normal leading-[24px]" style={{ color: "#666d80" }}>
                  Client progress updates
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {client.checkIns.length > 0 ? (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {client.checkIns.map((checkIn) => (
                    <div
                      key={checkIn.id}
                      className="p-4 rounded-[12px] border border-[#e5e7eb] hover:border-[#007aff] hover:shadow-sm transition-all"
                      style={{ backgroundColor: "#f9fafb" }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                          {format(new Date(checkIn.date), "MMM d, yyyy")}
                        </p>
                        <Calendar className="w-4 h-4" style={{ color: "#666d80" }} />
                      </div>
                      <div className="space-y-2 mt-3">
                        {checkIn.weight && (
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] font-normal" style={{ color: "#666d80" }}>Weight</span>
                            <span className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                              {checkIn.weight} kg
                            </span>
                          </div>
                        )}
                        {checkIn.steps && (
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] font-normal" style={{ color: "#666d80" }}>Steps</span>
                            <span className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                              {checkIn.steps.toLocaleString()}
                            </span>
                          </div>
                        )}
                        {checkIn.notes && (
                          <div className="mt-2 pt-2 border-t border-[#e5e7eb]">
                            <p className="text-[12px] font-normal italic" style={{ color: "#666d80" }}>
                              {checkIn.notes}
                            </p>
                          </div>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
                  <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>No check-ins yet</p>
                </div>
            )}
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  )
}

