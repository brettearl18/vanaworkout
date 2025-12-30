import { z } from "zod"

export const checkInSchema = z.object({
  date: z.date().optional(),
  weight: z.number().positive().optional().nullable(),
  steps: z.number().int().positive().optional().nullable(),
  notes: z.string().optional().nullable(),
})

export type CheckInInput = z.infer<typeof checkInSchema>


