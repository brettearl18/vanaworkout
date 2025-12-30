import { requireClient } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { CheckInForm } from "@/components/app/checkin-form"
import { CheckInCharts } from "@/components/app/checkin-charts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { format } from "date-fns"

export default async function CheckInPage() {
  const user = await requireClient()

  // Get today's check-in if it exists
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayCheckIn = await prisma.checkIn.findFirst({
    where: {
      clientId: user!.id,
      date: {
        gte: today,
        lt: tomorrow,
      },
    },
  })

  // Get recent check-ins
  const recentCheckIns = await prisma.checkIn.findMany({
    where: {
      clientId: user!.id,
    },
    orderBy: {
      date: "desc",
    },
    take: 30,
  })

  return (
    <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <div className="mb-6">
        <Link href="/client/home">
          <Button variant="ghost">← Back</Button>
        </Link>
      </div>

      <h1 className="mb-6 text-h1 text-gradient-primary">Daily Check-In</h1>

      {/* Progress Charts */}
      {recentCheckIns.length > 0 && (
        <div className="mb-6">
          <CheckInCharts checkIns={recentCheckIns} />
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-h3">Today&apos;s Check-In</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckInForm initialCheckIn={todayCheckIn || undefined} />
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-h3">Recent Check-Ins</CardTitle>
          </CardHeader>
          <CardContent>
            {recentCheckIns.length === 0 ? (
              <p className="text-sm text-gray-500">No check-ins yet</p>
            ) : (
              <div className="space-y-3">
                {recentCheckIns.map((checkIn) => (
                  <div
                    key={checkIn.id}
                    className="flex items-center justify-between rounded-xl border-2 border-gray-200 p-3 hover:border-primary-300 transition-colors"
                  >
                    <div>
                      <p className="font-medium">
                        {format(checkIn.date, "MMM d, yyyy")}
                      </p>
                      <div className="mt-1 flex gap-4 text-sm text-gray-600">
                        {checkIn.weight && (
                          <span>Weight: {checkIn.weight} kg</span>
                        )}
                        {checkIn.steps && (
                          <span>Steps: {checkIn.steps.toLocaleString()}</span>
                        )}
                      </div>
                      {checkIn.notes && (
                        <p className="mt-1 text-sm text-gray-500">
                          {checkIn.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

