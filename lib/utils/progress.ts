import type { WorkoutSession, SetLog, WorkoutTemplate } from "@prisma/client"

export interface WorkoutSessionWithLogs extends WorkoutSession {
  setLogs: SetLog[]
  workoutTemplate: WorkoutTemplate
}

/**
 * Calculate total volume (weight × reps) for a workout session
 */
export function calculateWorkoutVolume(session: WorkoutSessionWithLogs): number {
  return session.setLogs.reduce((total, log) => {
    if (log.weight && log.reps && log.completed) {
      return total + log.weight * log.reps
    }
    return total
  }, 0)
}

/**
 * Calculate total volume across all workouts
 */
export function calculateTotalVolume(sessions: WorkoutSessionWithLogs[]): number {
  return sessions.reduce((total, session) => total + calculateWorkoutVolume(session), 0)
}

/**
 * Find Personal Records (PRs) for each exercise
 */
export function findPersonalRecords(sessions: WorkoutSessionWithLogs[]): {
  exercise: string
  maxWeight: number
  maxReps: number
  maxVolume: number
  date: Date
}[] {
  const exerciseMap = new Map<
    string,
    {
      maxWeight: number
      maxReps: number
      maxVolume: number
      date: Date
    }
  >()

  sessions.forEach((session) => {
    session.setLogs.forEach((log) => {
      if (!log.completed || !log.exerciseName) return

      const current = exerciseMap.get(log.exerciseName) || {
        maxWeight: 0,
        maxReps: 0,
        maxVolume: 0,
        date: session.completedAt || session.date,
      }

      if (log.weight && log.weight > current.maxWeight) {
        current.maxWeight = log.weight
        current.date = session.completedAt || session.date
      }

      if (log.reps && log.reps > current.maxReps) {
        current.maxReps = log.reps
        current.date = session.completedAt || session.date
      }

      const volume = (log.weight || 0) * (log.reps || 0)
      if (volume > current.maxVolume) {
        current.maxVolume = volume
        current.date = session.completedAt || session.date
      }

      exerciseMap.set(log.exerciseName, current)
    })
  })

  return Array.from(exerciseMap.entries()).map(([exercise, data]) => ({
    exercise,
    ...data,
  }))
}

/**
 * Group workouts by date for charting
 */
export function groupWorkoutsByDate(
  sessions: WorkoutSessionWithLogs[]
): { date: string; count: number; volume: number }[] {
  const dateMap = new Map<string, { count: number; volume: number }>()

  sessions.forEach((session) => {
    const date = session.completedAt
      ? new Date(session.completedAt).toISOString().split("T")[0]
      : new Date(session.date).toISOString().split("T")[0]

    const current = dateMap.get(date) || { count: 0, volume: 0 }
    current.count += 1
    current.volume += calculateWorkoutVolume(session)
    dateMap.set(date, current)
  })

  return Array.from(dateMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Calculate average workout volume
 */
export function calculateAverageVolume(sessions: WorkoutSessionWithLogs[]): number {
  if (sessions.length === 0) return 0
  return calculateTotalVolume(sessions) / sessions.length
}

/**
 * Get workout streak (consecutive days with completed workouts)
 */
export function getWorkoutStreak(sessions: WorkoutSessionWithLogs[]): number {
  if (sessions.length === 0) return 0

  const sortedSessions = [...sessions].sort((a, b) => {
    const dateA = a.completedAt || a.date
    const dateB = b.completedAt || b.date
    return dateB.getTime() - dateA.getTime()
  })

  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)

  for (const session of sortedSessions) {
    const sessionDate = new Date(session.completedAt || session.date)
    sessionDate.setHours(0, 0, 0, 0)

    const daysDiff = Math.floor(
      (currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysDiff === streak) {
      streak++
      currentDate = new Date(sessionDate)
      currentDate.setDate(currentDate.getDate() - 1)
    } else if (daysDiff > streak) {
      break
    }
  }

  return streak
}

