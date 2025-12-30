"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { WorkoutDetailDialog } from "./workout-detail-dialog"
import { calculateWorkoutVolume } from "@/lib/utils/progress"
import type { WorkoutSessionWithLogs } from "@/lib/utils/progress"
import type { WorkoutSession, SetLog, WorkoutTemplate } from "@prisma/client"

interface ProgressClientProps {
  workouts: (WorkoutSession & {
    setLogs: SetLog[]
    workoutTemplate: WorkoutTemplate
  })[]
}

export function ProgressClient({ workouts }: ProgressClientProps) {
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSessionWithLogs | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleViewDetails = (workout: WorkoutSessionWithLogs) => {
    setSelectedWorkout(workout)
    setDialogOpen(true)
  }

  return (
    <>
      <div className="space-y-4">
        {workouts.map((workout) => {
          const volume = calculateWorkoutVolume(workout as WorkoutSessionWithLogs)
          const completedSets = workout.setLogs.filter((log) => log.completed).length

          return (
            <div
              key={workout.id}
              className="flex items-center justify-between rounded-xl border-2 border-gray-200 p-4 hover:border-primary-300 hover:shadow-md transition-all"
            >
              <div className="flex-1">
                <h3 className="font-semibold">{workout.workoutTemplate.name}</h3>
                {workout.completedAt && (
                  <p className="text-sm text-gray-500">
                    {format(workout.completedAt, "MMM d, yyyy 'at' h:mm a")}
                  </p>
                )}
                <div className="mt-2 flex gap-4 text-sm text-gray-600">
                  <span>{completedSets} sets completed</span>
                  {volume > 0 && <span>Volume: {volume.toLocaleString()} kg</span>}
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => handleViewDetails(workout as WorkoutSessionWithLogs)}
                className="border-primary-200 hover:bg-primary-50 hover:border-primary-300"
              >
                View Details
              </Button>
            </div>
          )
        })}
      </div>

      <WorkoutDetailDialog
        workout={selectedWorkout}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  )
}

