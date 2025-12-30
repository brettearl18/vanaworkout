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

// GET - Get single exercise
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    const exercise = await prisma.exercise.findUnique({
      where: { id: params.id },
    })

    if (!exercise) {
      return NextResponse.json({ error: "Exercise not found" }, { status: 404 })
    }

    return NextResponse.json(exercise)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch exercise" },
      { status: 500 }
    )
  }
}

// PUT - Update exercise
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    const body = await request.json()
    const validated = exerciseSchema.parse(body)

    // Extract YouTube video ID if provided
    const youtubeUrl = validated.youtubeUrl
      ? extractYouTubeVideoId(validated.youtubeUrl) || null
      : null

    const exercise = await prisma.exercise.update({
      where: { id: params.id },
      data: {
        ...validated,
        youtubeUrl,
      },
    })

    return NextResponse.json(exercise)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update exercise" },
      { status: 500 }
    )
  }
}

// DELETE - Delete exercise
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    await prisma.exercise.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete exercise" },
      { status: 500 }
    )
  }
}


