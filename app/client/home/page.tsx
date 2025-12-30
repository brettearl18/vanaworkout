import { requireClient } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { WorkoutCard } from "@/components/app/workout-card"
import Link from "next/link"
import { format } from "date-fns"
import { Play, Calendar, Target } from "lucide-react"

export default async function ClientDashboard() {
  const user = await requireClient()
  
  // requireClient() redirects if null, so user is never null here
  // Use non-null assertion since requireClient() never returns null
  const userId = user!.id

  // Parallelize all database queries for faster loading
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [assignment, todaySession, nextWorkout, recentWorkouts, upcomingWorkouts] = await Promise.all([
    // Get active program assignment
    prisma.programAssignment.findFirst({
      where: {
        clientId: userId,
        status: "ACTIVE",
      },
      include: {
        program: true,
      },
      orderBy: {
        startDate: "desc",
      },
    }),

    // Get today's workout session
    prisma.workoutSession.findFirst({
      where: {
        clientId: userId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        workoutTemplate: true,
      },
    }),

    // Get next upcoming workout
    prisma.workoutSession.findFirst({
      where: {
        clientId: userId,
        status: "NOT_STARTED",
        date: {
          gte: today,
        },
      },
      include: {
        workoutTemplate: true,
      },
      orderBy: {
        date: "asc",
      },
    }),

    // Get recent workouts (all statuses, but prioritize completed)
    prisma.workoutSession.findMany({
      where: {
        clientId: userId,
      },
      include: {
        workoutTemplate: true,
      },
      orderBy: [
        {
          completedAt: "desc",
        },
        {
          date: "desc",
        },
      ],
      take: 20, // Show more workouts
    }),

    // Get upcoming workouts (not started, future dates)
    prisma.workoutSession.findMany({
      where: {
        clientId: userId,
        status: "NOT_STARTED",
        date: {
          gt: tomorrow,
        },
      },
      include: {
        workoutTemplate: true,
      },
      orderBy: {
        date: "asc",
      },
      take: 10,
    }),
  ])

  // Determine which workout to show for "Start Workout"
  const workoutToStart = todaySession || nextWorkout

  return (
    <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <h1 className="mb-6 text-h1 text-gradient-primary">Welcome back, {user!.name || "Client"}!</h1>

      {/* Start Today's Workout - Prominent Section */}
      {workoutToStart && workoutToStart.status === "NOT_STARTED" && (
        <Card
          className="mb-6 border-0 shadow-xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #1f1f1f 0%, #0d0d12 100%)",
            borderRadius: "16px"
          }}
        >
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                >
                  <Play className="w-8 h-8 text-white" fill="white" />
                </div>
                <div>
                  <h2 className="text-[24px] font-bold text-white mb-1">
                    {todaySession ? "Today's Workout" : "Next Workout"}
                  </h2>
                  <p className="text-[16px] text-white/90 mb-1">
                    {workoutToStart.workoutTemplate.name}
                  </p>
                  <div className="flex items-center gap-3 text-[14px] text-white/70">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {format(workoutToStart.date, "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
              </div>
              <Link href={`/client/workout/${workoutToStart.id}`} className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto rounded-[10px] px-8 py-6 text-[16px] font-semibold transition-all duration-200 hover:opacity-90"
                  style={{
                    backgroundColor: "#007aff",
                    color: "#ffffff",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0, 122, 255, 0.3)"
                  }}
                >
                  <Play className="w-5 h-5 mr-2" fill="white" />
                  Start Workout
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {assignment ? (
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Program</CardTitle>
              <CardDescription>{assignment.program.title}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={`/client/program/${assignment.program.id}`}>
                <Button variant="gradient">View Program</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>No Active Program</CardTitle>
            <CardDescription>Contact your coach to get assigned a program</CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Show workout card if it's in progress or completed */}
      {todaySession && todaySession.status !== "NOT_STARTED" && (
        <div className="mb-6">
          <WorkoutCard workout={todaySession} variant="hero" />
        </div>
      )}

      {nextWorkout && !todaySession && nextWorkout.status !== "NOT_STARTED" && (
        <div className="mb-6">
          <WorkoutCard workout={nextWorkout} variant="hero" />
        </div>
      )}

      {/* Upcoming Workouts */}
      {upcomingWorkouts.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Upcoming Workouts</CardTitle>
            <CardDescription>Your scheduled workouts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingWorkouts.map((workout) => (
                <WorkoutCard key={workout.id} workout={workout} variant="compact" />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Workouts - Always show this section */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Workouts</CardTitle>
          <CardDescription>
            {recentWorkouts.length > 0
              ? `Showing ${recentWorkouts.length} recent workouts`
              : "No workouts yet"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentWorkouts.length > 0 ? (
            <>
              <div className="space-y-3">
                {recentWorkouts.map((workout) => (
                  <WorkoutCard key={workout.id} workout={workout} variant="compact" />
                ))}
              </div>
              <div className="mt-4">
                <Link href="/client/progress">
                  <Button variant="gradient" className="w-full">
                    View All Progress
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No workouts found. Start your first workout to see it here!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

