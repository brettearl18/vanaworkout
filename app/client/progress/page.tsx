import { requireClient } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { format } from "date-fns"
import { ProgressCharts } from "@/components/app/progress-charts"
import { WorkoutDetailDialog } from "@/components/app/workout-detail-dialog"
import {
  calculateTotalVolume,
  findPersonalRecords,
  groupWorkoutsByDate,
  calculateAverageVolume,
  getWorkoutStreak,
  type WorkoutSessionWithLogs,
} from "@/lib/utils/progress"
import { ProgressClient } from "@/components/app/progress-client"

export default async function ProgressPage() {
  const user = await requireClient()
  const userId = user!.id

  const completedWorkouts = await prisma.workoutSession.findMany({
    where: {
      clientId: userId,
      status: "COMPLETED",
    },
    include: {
      workoutTemplate: true,
      setLogs: {
        orderBy: {
          setNumber: "asc",
        },
      },
    },
    orderBy: {
      completedAt: "desc",
    },
  })

  // Calculate statistics
  const totalWorkouts = completedWorkouts.length
  const totalVolume = calculateTotalVolume(completedWorkouts as WorkoutSessionWithLogs[])
  const averageVolume = calculateAverageVolume(completedWorkouts as WorkoutSessionWithLogs[])
  const workoutStreak = getWorkoutStreak(completedWorkouts as WorkoutSessionWithLogs[])
  const personalRecords = findPersonalRecords(completedWorkouts as WorkoutSessionWithLogs[])
  const chartData = groupWorkoutsByDate(completedWorkouts as WorkoutSessionWithLogs[])

  return (
    <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <div className="mb-6">
        <Link href="/client/home">
          <Button variant="ghost">← Back</Button>
        </Link>
      </div>

      <h1 className="mb-6 text-h1 text-gradient-primary">Progress</h1>

      {completedWorkouts.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-500">No completed workouts yet</p>
            <p className="mt-2 text-sm text-gray-400">
              Complete your first workout to see your progress here!
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card variant="elevated">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Workouts</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-metric text-gradient-primary">{totalWorkouts}</p>
                <p className="text-xs text-gray-500 mt-1">Completed sessions</p>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-metric text-gradient-primary">{totalVolume.toLocaleString()} kg</p>
                <p className="text-xs text-gray-500 mt-1">Lifetime volume</p>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Average Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-metric text-gradient-primary">{Math.round(averageVolume).toLocaleString()} kg</p>
                <p className="text-xs text-gray-500 mt-1">Per workout</p>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Current Streak</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-metric text-gradient-primary">{workoutStreak}</p>
                <p className="text-xs text-gray-500 mt-1">Days in a row</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          {chartData.length > 0 && (
            <div className="mb-6">
              <ProgressCharts workoutData={chartData} />
            </div>
          )}

          {/* Personal Records */}
          {personalRecords.length > 0 && (
            <Card variant="elevated" className="mb-6">
              <CardHeader>
                <CardTitle className="text-h2">Personal Records</CardTitle>
                <CardDescription>Your best performances by exercise</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {personalRecords
                    .filter((pr) => pr.maxWeight > 0 || pr.maxReps > 0)
                    .slice(0, 6)
                    .map((pr) => (
                      <div
                        key={pr.exercise}
                        className="rounded-xl border-2 border-gray-200 p-4 hover:border-primary-300 hover:shadow-md transition-all"
                      >
                        <h3 className="font-semibold mb-2">{pr.exercise}</h3>
                        <div className="space-y-1 text-sm">
                          {pr.maxWeight > 0 && (
                            <p className="text-gray-600">
                              Max Weight: <span className="font-medium">{pr.maxWeight} kg</span>
                            </p>
                          )}
                          {pr.maxReps > 0 && (
                            <p className="text-gray-600">
                              Max Reps: <span className="font-medium">{pr.maxReps}</span>
                            </p>
                          )}
                          {pr.maxVolume > 0 && (
                            <p className="text-gray-600">
                              Max Volume: <span className="font-medium">
                                {pr.maxVolume.toLocaleString()} kg
                              </span>
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-2">
                            {format(pr.date, "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Workout History */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="text-h2">Workout History</CardTitle>
              <CardDescription>View details of your completed workouts</CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressClient workouts={completedWorkouts as WorkoutSessionWithLogs[]} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
