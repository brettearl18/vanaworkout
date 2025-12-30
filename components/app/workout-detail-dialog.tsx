"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import type { WorkoutSession, SetLog, WorkoutTemplate } from "@prisma/client"

interface WorkoutSessionWithLogs extends WorkoutSession {
  setLogs: SetLog[]
  workoutTemplate: WorkoutTemplate
}

interface WorkoutDetailDialogProps {
  workout: WorkoutSessionWithLogs | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WorkoutDetailDialog({
  workout,
  open,
  onOpenChange,
}: WorkoutDetailDialogProps) {
  if (!workout) return null

  // Group set logs by exercise
  const exerciseGroups = workout.setLogs.reduce(
    (acc, log) => {
      if (!acc[log.exerciseName]) {
        acc[log.exerciseName] = []
      }
      acc[log.exerciseName].push(log)
      return acc
    },
    {} as Record<string, SetLog[]>
  )

  const totalVolume = workout.setLogs.reduce((total, log) => {
    if (log.setNumber > 0 && log.weight && log.reps && log.completed) {
      return total + log.weight * log.reps
    }
    return total
  }, 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{workout.workoutTemplate.name}</DialogTitle>
          <DialogDescription>
            {workout.completedAt &&
              `Completed: ${format(workout.completedAt, "MMM d, yyyy 'at' h:mm a")}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Sets</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {workout.setLogs.filter((log) => log.setNumber > 0 && log.completed).length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {totalVolume.toLocaleString()} kg
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            {Object.entries(exerciseGroups).map(([exerciseName, logs]) => {
              const sortedLogs = [...logs].sort((a, b) => a.setNumber - b.setNumber)
              const exerciseVolume = sortedLogs.reduce((total, log) => {
                if (log.setNumber > 0 && log.weight && log.reps && log.completed) {
                  return total + log.weight * log.reps
                }
                return total
              }, 0)

              return (
                <Card key={exerciseName}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{exerciseName}</CardTitle>
                      <span className="text-sm text-gray-500">
                        Volume: {exerciseVolume.toLocaleString()} kg
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {sortedLogs
                        .filter((log) => log.setNumber > 0) // Filter out exercise notes
                        .map((log) => (
                          <div
                            key={log.id}
                            className="flex items-center justify-between rounded-lg border p-3"
                          >
                            <div className="flex-1">
                              <p className="font-medium">Set {log.setNumber}</p>
                              <div className="flex gap-4 text-sm text-gray-600">
                                {log.reps && <span>Reps: {log.reps}</span>}
                                {log.weight && <span>Weight: {log.weight} kg</span>}
                                {log.rpe && <span>RPE: {log.rpe}</span>}
                              </div>
                              {log.notes && (
                                <p className="mt-1 text-xs text-gray-500">{log.notes}</p>
                              )}
                            </div>
                            <div className="ml-4">
                              {log.completed ? (
                                <span className="text-green-600 font-medium">✓</span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </div>
                          </div>
                        ))}
                      {/* Show exercise notes if they exist */}
                      {sortedLogs.find((log) => log.setNumber === 0 && log.notes) && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="font-medium text-sm mb-2">Exercise Notes</p>
                          <p className="text-sm text-gray-600 italic">
                            {sortedLogs.find((log) => log.setNumber === 0)?.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {workout.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">{workout.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}


