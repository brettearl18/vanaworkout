import { z } from "zod"

export const setLogSchema = z.object({
  exerciseName: z.string().min(1),
  setNumber: z.number().int().positive(),
  reps: z.number().int().positive().optional(),
  weight: z.number().positive().optional(),
  rpe: z.number().int().min(1).max(10).optional(),
  completed: z.boolean().default(false),
  notes: z.string().optional(),
})

export const workoutSessionSchema = z.object({
  workoutTemplateId: z.string().uuid(),
  date: z.date().optional(),
  notes: z.string().optional(),
})


