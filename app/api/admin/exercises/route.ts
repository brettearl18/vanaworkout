import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { z } from "zod"
import { isValidYouTubeUrl } from "@/lib/utils/youtube"
import { extractYouTubeVideoId } from "@/lib/utils/youtube"

const exerciseSchema = z.object({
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

// GET - List exercises with optional filtering
export async function GET(request: Request) {
  try {
    await requireAdmin()
    const { searchParams } = new URL(request.url)
    
    const search = searchParams.get("search") || ""
    const primaryMuscle = searchParams.get("primaryMuscle") || ""
    const muscles = searchParams.get("muscles") // Comma-separated list of muscles
    const equipment = searchParams.get("equipment") || ""
    const category = searchParams.get("category") || ""

    const where: any = {}
    const andConditions: any[] = []

    // Search filter
    if (search) {
      andConditions.push({
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { tags: { has: search } },
        ],
      })
    }

    // Muscle filter - Support both single muscle (legacy) and multiple muscles (new)
    if (muscles) {
      const muscleList = muscles.split(",").filter(m => m.trim())
      if (muscleList.length > 0) {
        // Search in both primaryMuscle and secondaryMuscles
        andConditions.push({
          OR: [
            { primaryMuscle: { in: muscleList } },
            { secondaryMuscles: { hasSome: muscleList } },
          ],
        })
      }
    } else if (primaryMuscle) {
      // Legacy support: single muscle filter
      andConditions.push({
        OR: [
          { primaryMuscle: primaryMuscle },
          { secondaryMuscles: { has: primaryMuscle } },
        ],
      })
    }

    if (equipment) {
      andConditions.push({ equipment: equipment })
    }

    if (category) {
      andConditions.push({ category: category })
    }

    // Combine all conditions with AND
    if (andConditions.length > 0) {
      where.AND = andConditions
    }

    const exercises = await prisma.exercise.findMany({
      where,
      orderBy: { name: "asc" },
    })

    return NextResponse.json(exercises)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch exercises" },
      { status: 500 }
    )
  }
}

// POST - Create single or bulk exercises
export async function POST(request: Request) {
  try {
    await requireAdmin()
    const body = await request.json()

    // Check if it's bulk import (array) or single exercise
    if (Array.isArray(body)) {
      // Bulk import
      const exercises = []
      for (const exerciseData of body) {
        const validated = exerciseSchema.parse(exerciseData)
        
        // Extract YouTube video ID if provided
        const youtubeUrl = validated.youtubeUrl
          ? extractYouTubeVideoId(validated.youtubeUrl) || null
          : null

        const exercise = await prisma.exercise.create({
          data: {
            ...validated,
            youtubeUrl,
          },
        })
        exercises.push(exercise)
      }
      return NextResponse.json({ count: exercises.length, exercises })
    } else {
      // Single exercise
      const validated = exerciseSchema.parse(body)
      
      // Extract YouTube video ID if provided
      const youtubeUrl = validated.youtubeUrl
        ? extractYouTubeVideoId(validated.youtubeUrl) || null
        : null

      const exercise = await prisma.exercise.create({
        data: {
          ...validated,
          youtubeUrl,
        },
      })

      return NextResponse.json(exercise)
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create exercise" },
      { status: 500 }
    )
  }
}


