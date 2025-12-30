import { z } from "zod"
import { isValidYouTubeUrl } from "@/lib/utils/youtube"

export const programSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().optional().nullable(),
  weeks: z.number().int().positive().optional(),
})

// Program categories for filtering
export const PROGRAM_CATEGORIES = [
  "strength",
  "hypertrophy",
  "endurance",
  "rehabilitation",
  "beginner",
  "intermediate",
  "advanced",
  "weight-loss",
  "muscle-gain",
  "powerlifting",
  "bodybuilding",
  "athletic-performance",
  "mobility",
  "general-fitness",
] as const

export const workoutTemplateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dayIndex: z.number().int().min(0),
  order: z.number().int().min(0).default(0),
  notes: z.string().optional(),
})

export const exerciseTemplateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  notes: z.string().optional(),
  youtubeUrl: z
    .string()
    .optional()
    .nullable()
    .refine(
      (url) => !url || isValidYouTubeUrl(url),
      "Please enter a valid YouTube URL or video ID"
    ),
  sets: z.array(
    z.object({
      reps: z.number().int().positive().optional(),
      target: z.string().optional(),
      tempo: z.string().optional(),
      rest: z.string().optional(),
    })
  ),
  order: z.number().int().min(0).default(0),
})

export const programAssignmentSchema = z.object({
  programId: z.string().uuid(),
  clientId: z.string().uuid(),
  startDate: z.date().optional(),
})

