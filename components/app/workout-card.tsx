import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { HeroCard } from "./hero-card"
import Link from "next/link"
import { format } from "date-fns"
import type { WorkoutSession, WorkoutTemplate } from "@prisma/client"

interface WorkoutCardProps {
  workout: WorkoutSession & {
    workoutTemplate: WorkoutTemplate
  }
  variant?: "hero" | "compact"
  showDate?: boolean
}

export function WorkoutCard({ workout, variant = "hero", showDate = true }: WorkoutCardProps) {
  if (variant === "hero") {
    return (
      <HeroCard
        title={workout.workoutTemplate.name}
        subtitle={workout.workoutTemplate.name}
        meta={[
          showDate && workout.completedAt
            ? format(workout.completedAt, "MMM d, yyyy")
            : workout.date
            ? format(workout.date, "MMM d, yyyy")
            : "",
        ].filter(Boolean)}
        gradient="hero"
        className="min-h-[200px]"
      >
        <Link href={`/client/workout/${workout.id}`} className="mt-4">
          <Button className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30">
            {workout.status === "COMPLETED" ? "View Workout" : "Start Workout"}
          </Button>
        </Link>
      </HeroCard>
    )
  }

  // Compact variant
  return (
    <Card variant="elevated" className="hover:shadow-lg transition-shadow">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-h4">{workout.workoutTemplate.name}</h3>
            {showDate && (
              <p className="text-sm text-gray-500 mt-1">
                {workout.completedAt
                  ? format(workout.completedAt, "MMM d, yyyy 'at' h:mm a")
                  : workout.date
                  ? format(workout.date, "MMM d, yyyy")
                  : ""}
              </p>
            )}
            {workout.status === "COMPLETED" && (
              <span className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                Completed
              </span>
            )}
          </div>
          <Link href={`/client/workout/${workout.id}`}>
            <Button variant="outline" size="sm">
              {workout.status === "COMPLETED" ? "View" : "Start"}
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}


