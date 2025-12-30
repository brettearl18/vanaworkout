"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Check, ArrowLeft, Play, History } from "lucide-react"
import type { WorkoutSession, WorkoutTemplate, ExerciseTemplate, SetLog } from "@prisma/client"
import { getYouTubeEmbedUrl } from "@/lib/utils/youtube"
import { format } from "date-fns"

interface WorkoutSessionWithRelations extends WorkoutSession {
  workoutTemplate: WorkoutTemplate & {
    exercises: ExerciseTemplate[]
  }
  setLogs: SetLog[]
}

export function WorkoutSessionClient({
  session: initialSession,
}: {
  session: WorkoutSessionWithRelations
}) {
  const router = useRouter()
  const [session, setSession] = useState(initialSession)
  const [isSaving, setIsSaving] = useState(false)
  const [showVideoDialog, setShowVideoDialog] = useState<{ [key: string]: boolean }>({})
  const [exerciseHistory, setExerciseHistory] = useState<{ [key: string]: any[] }>({})
  const [loadingHistory, setLoadingHistory] = useState<{ [key: string]: boolean }>({})
  const [exerciseNotes, setExerciseNotes] = useState<{ [key: string]: string }>({})

  const getSetLog = (exerciseName: string, setNumber: number) => {
    return session.setLogs.find(
      (log) => log.exerciseName === exerciseName && log.setNumber === setNumber
    )
  }

  const getExerciseNotes = (exerciseName: string) => {
    // Check local state first (for immediate updates)
    if (exerciseNotes[exerciseName] !== undefined) {
      return exerciseNotes[exerciseName]
    }
    // Exercise notes are stored in a SetLog with setNumber 0
    const notesLog = session.setLogs.find(
      (log) => log.exerciseName === exerciseName && log.setNumber === 0
    )
    const notes = notesLog?.notes || ""
    // Initialize local state
    setExerciseNotes((prev) => ({ ...prev, [exerciseName]: notes }))
    return notes
  }

  const updateExerciseNotes = async (exerciseName: string, notes: string) => {
    // Store exercise notes in a SetLog with setNumber 0
    const existingLog = session.setLogs.find(
      (log) => log.exerciseName === exerciseName && log.setNumber === 0
    )
    const logData = {
      workoutSessionId: session.id,
      exerciseName,
      setNumber: 0,
      notes: notes || null,
      completed: true, // Mark as completed so it's saved
    }

    try {
      const response = await fetch("/api/workout/set-log", {
        method: existingLog ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...logData,
          id: existingLog?.id,
        }),
      })

      if (response.ok) {
        const updatedLog = await response.json()
        setSession((prev) => ({
          ...prev,
          setLogs: existingLog
            ? prev.setLogs.map((log) =>
                log.id === updatedLog.id ? updatedLog : log
              )
            : [...prev.setLogs, updatedLog],
        }))
      }
    } catch (error) {
      console.error("Failed to update exercise notes:", error)
    }
  }

  const updateSetLog = async (
    exerciseName: string,
    setNumber: number,
    updates: Partial<SetLog>
  ) => {
    const existingLog = getSetLog(exerciseName, setNumber)
    const logData = {
      workoutSessionId: session.id,
      exerciseName,
      setNumber,
      ...updates,
    }

    try {
      const response = await fetch("/api/workout/set-log", {
        method: existingLog ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...logData,
          id: existingLog?.id,
        }),
      })

      if (response.ok) {
        const updatedLog = await response.json()
        setSession((prev) => ({
          ...prev,
          setLogs: existingLog
            ? prev.setLogs.map((log) =>
                log.id === updatedLog.id ? updatedLog : log
              )
            : [...prev.setLogs, updatedLog],
        }))
      }
    } catch (error) {
      console.error("Failed to update set log:", error)
    }
  }

  const handleStartWorkout = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/workout/session/${session.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "IN_PROGRESS",
          startedAt: new Date().toISOString(),
        }),
      })

      if (response.ok) {
        const updated = await response.json()
        setSession(updated)
      }
    } catch (error) {
      console.error("Failed to start workout:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCompleteWorkout = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/workout/session/${session.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "COMPLETED",
          completedAt: new Date().toISOString(),
        }),
      })

      if (response.ok) {
        router.push("/client/home")
      }
    } catch (error) {
      console.error("Failed to complete workout:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const loadExerciseHistory = async (exerciseName: string) => {
    if (exerciseHistory[exerciseName]) {
      return // Already loaded
    }

    setLoadingHistory((prev) => ({ ...prev, [exerciseName]: true }))
    try {
      const response = await fetch(
        `/api/workout/history?exerciseName=${encodeURIComponent(exerciseName)}&clientId=${session.clientId}`
      )
      if (response.ok) {
        const data = await response.json()
        setExerciseHistory((prev) => ({ ...prev, [exerciseName]: data }))
      }
    } catch (error) {
      console.error("Failed to load exercise history:", error)
    } finally {
      setLoadingHistory((prev) => ({ ...prev, [exerciseName]: false }))
    }
  }

  if (session.status === "NOT_STARTED") {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <Button
          variant="ghost"
          onClick={() => router.push("/client/home")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Card variant="elevated" className="text-center">
          <CardHeader>
            <CardTitle className="text-h2">{session.workoutTemplate.name}</CardTitle>
            {session.workoutTemplate.notes && (
              <p className="text-body text-gray-600 mt-2">{session.workoutTemplate.notes}</p>
            )}
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-body-lg">Ready to start your workout?</p>
            <Button 
              onClick={handleStartWorkout} 
              disabled={isSaving} 
              variant="gradient"
              size="lg"
              className="w-full"
            >
              Start Workout
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push("/client/home")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        {session.status === "IN_PROGRESS" && (
          <Button 
            onClick={handleCompleteWorkout} 
            disabled={isSaving}
            variant="gradient"
            size="lg"
          >
            <Check className="mr-2 h-4 w-4" />
            Finish Workout
          </Button>
        )}
      </div>

      <h1 className="mb-6 text-h1 text-gradient-primary">{session.workoutTemplate.name}</h1>

      <div className="space-y-6">
        {session.workoutTemplate.exercises.map((exercise) => {
          const sets = Array.isArray(exercise.sets) ? exercise.sets : []
          return (
            <Card key={exercise.id} variant="elevated" className="mb-6">
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-h3 mb-2">{exercise.name}</CardTitle>
                    {exercise.notes && (
                      <p className="text-body text-gray-600 mt-2">{exercise.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 w-full">
                    {exercise.youtubeUrl && getYouTubeEmbedUrl(exercise.youtubeUrl) && (
                      <Dialog
                        open={showVideoDialog[exercise.id] || false}
                        onOpenChange={(open) =>
                          setShowVideoDialog((prev) => ({ ...prev, [exercise.id]: open }))
                        }
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="default"
                            className="flex items-center gap-2 px-4 py-2.5 border-2 border-blue-400 bg-blue-50 hover:bg-blue-100 hover:border-blue-500 text-blue-700 font-semibold shadow-sm min-w-[140px]"
                          >
                            <Play className="w-5 h-5" fill="currentColor" />
                            Watch Video
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>{exercise.name} - Demonstration</DialogTitle>
                          </DialogHeader>
                          <div className="relative aspect-video w-full rounded-lg overflow-hidden">
                            <iframe
                              src={getYouTubeEmbedUrl(exercise.youtubeUrl) || undefined}
                              title={`${exercise.name} demonstration`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="absolute inset-0 w-full h-full"
                            />
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                    <Dialog
                      onOpenChange={(open) => {
                        if (open) {
                          loadExerciseHistory(exercise.name)
                        }
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="default"
                          className="flex items-center gap-2 px-4 py-2.5 border-2 border-green-400 bg-green-50 hover:bg-green-100 hover:border-green-500 text-green-700 font-semibold shadow-sm min-w-[140px]"
                        >
                          <History className="w-5 h-5" />
                          View History
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{exercise.name} - History</DialogTitle>
                        </DialogHeader>
                        {loadingHistory[exercise.name] ? (
                          <div className="py-8 text-center text-gray-500">
                            Loading history...
                          </div>
                        ) : exerciseHistory[exercise.name]?.length > 0 ? (
                          <div className="space-y-4">
                            {exerciseHistory[exercise.name].map((session: any, idx: number) => (
                              <Card key={idx}>
                                <CardHeader>
                                  <CardTitle className="text-sm">
                                    {format(new Date(session.date), "MMM d, yyyy")}
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="space-y-2">
                                    {session.logs.map((log: any) => (
                                      <div
                                        key={log.id}
                                        className="flex items-center justify-between rounded-lg border p-2"
                                      >
                                        <div className="flex-1">
                                          <p className="text-sm font-medium">
                                            {log.setNumber === 0 ? "Exercise Notes" : `Set ${log.setNumber}`}
                                          </p>
                                          {log.setNumber === 0 ? (
                                            <p className="text-xs text-gray-600 mt-1 italic">{log.notes}</p>
                                          ) : (
                                            <div className="flex gap-4 text-xs text-gray-600 mt-1">
                                              {log.reps && <span>Reps: {log.reps}</span>}
                                              {log.weight && <span>Weight: {log.weight} kg</span>}
                                              {log.rpe && <span>RPE: {log.rpe}</span>}
                                            </div>
                                          )}
                                        </div>
                                        {log.completed && log.setNumber !== 0 && (
                                          <Check className="w-4 h-4 text-green-600" />
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="py-8 text-center text-gray-500">
                            No previous workouts found for this exercise.
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sets.map((set: any, idx: number) => {
                    const setNumber = idx + 1
                    const log = getSetLog(exercise.name, setNumber)
                    return (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-xl border-2 border-gray-200 p-4 hover:border-primary-300 transition-colors"
                      >
                        <div className="flex-1">
                          <p className="font-medium">Set {setNumber}</p>
                          <p className="text-xs sm:text-sm text-gray-500">
                            Target: {set.reps || "—"} reps
                            {set.target && ` @ ${set.target}`}
                            {set.tempo && ` (${set.tempo})`}
                            {set.rest && ` - Rest: ${set.rest}`}
                            {log?.rpe && (
                              <span className="ml-2 text-blue-600">RPE: {log.rpe}</span>
                            )}
                          </p>
                        </div>
                        <div className="flex items-end gap-2 flex-wrap">
                          <div className="flex flex-col gap-1">
                            <Label className="text-xs">Reps</Label>
                            <Input
                              type="text"
                              inputMode="numeric"
                              variant="modern"
                              className="w-16 sm:w-20"
                              value={log?.reps?.toString() || ""}
                              onChange={(e) => {
                                const value = e.target.value.trim()
                                const numValue = value === "" ? undefined : parseInt(value)
                                updateSetLog(exercise.name, setNumber, {
                                  reps: isNaN(numValue as number) ? undefined : numValue,
                                })
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label className="text-xs">Weight</Label>
                            <Input
                              type="text"
                              inputMode="decimal"
                              variant="modern"
                              className="w-16 sm:w-20"
                              value={log?.weight?.toString() || ""}
                              onChange={(e) => {
                                const value = e.target.value.trim()
                                const numValue = value === "" ? undefined : parseFloat(value)
                                updateSetLog(exercise.name, setNumber, {
                                  weight: isNaN(numValue as number) ? undefined : numValue,
                                })
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label className="text-xs">RPE</Label>
                            <Input
                              type="text"
                              inputMode="numeric"
                              variant="modern"
                              className="w-14 sm:w-16"
                              placeholder="1-10"
                              value={log?.rpe?.toString() || ""}
                              onChange={(e) => {
                                const value = e.target.value.trim()
                                const numValue = value === "" ? undefined : parseInt(value)
                                // Clamp RPE between 1-10
                                if (numValue !== undefined) {
                                  const clamped = Math.max(1, Math.min(10, numValue))
                                  updateSetLog(exercise.name, setNumber, {
                                    rpe: isNaN(clamped) ? undefined : clamped,
                                  })
                                } else {
                                  updateSetLog(exercise.name, setNumber, {
                                    rpe: undefined,
                                  })
                                }
                              }}
                            />
                          </div>
                          <div className="flex items-center pb-1 sm:pt-6">
                            <Checkbox
                              checked={log?.completed || false}
                              onCheckedChange={(checked) =>
                                updateSetLog(exercise.name, setNumber, {
                                  completed: checked === true,
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Exercise Notes Section */}
                <div className="mt-6 pt-6 border-t-2 border-gray-300">
                  <Label 
                    htmlFor={`exercise-notes-${exercise.id}`} 
                    className="text-base font-semibold mb-3 block text-gray-900"
                  >
                    Exercise Notes
                  </Label>
                  <Textarea
                    id={`exercise-notes-${exercise.id}`}
                    placeholder="Add notes about this exercise (e.g., form cues, how it felt, modifications, etc.)"
                    value={getExerciseNotes(exercise.name)}
                    onChange={(e) => {
                      // Update local state immediately for better UX
                      setExerciseNotes((prev) => ({
                        ...prev,
                        [exercise.name]: e.target.value,
                      }))
                    }}
                    onBlur={(e) => {
                      updateExerciseNotes(exercise.name, e.target.value)
                    }}
                    rows={4}
                    className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                  <p className="text-xs text-gray-600 mt-2 font-medium">
                    💡 These notes will be saved for future reference when you do this exercise again.
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

