import { z } from "zod"
import { isValidYouTubeUrl } from "@/lib/utils/youtube"

export const exerciseSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  primaryMuscle: z.string().optional().nullable(),
  secondaryMuscles: z.array(z.string()).optional().default([]),
  equipment: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  instructions: z.string().optional().nullable(),
  youtubeUrl: z
    .string()
    .optional()
    .nullable()
    .refine(
      (url) => !url || isValidYouTubeUrl(url),
      "Please enter a valid YouTube URL"
    ),
  imageUrl: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  injuryConsiderations: z.string().optional().nullable(),
})

export type ExerciseInput = z.infer<typeof exerciseSchema>

// Common muscle groups for filtering
export const MUSCLE_GROUPS = [
  "chest",
  "back",
  "shoulders",
  "arms",
  "biceps",
  "triceps",
  "legs",
  "quads",
  "hamstrings",
  "glutes",
  "calves",
  "core",
  "abs",
  "full body",
] as const

// Common equipment types
export const EQUIPMENT_TYPES = [
  "barbell",
  "dumbbell",
  "bodyweight",
  "machine",
  "cable",
  "kettlebell",
  "resistance band",
  "medicine ball",
  "other",
] as const

// Exercise categories
export const EXERCISE_CATEGORIES = [
  "strength",
  "cardio",
  "mobility",
  "plyometric",
  "stretching",
  "rehabilitation",
  "other",
] as const


