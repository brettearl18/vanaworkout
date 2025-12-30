import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { programSchema } from "@/lib/validations/program"
import { extractYouTubeVideoId } from "@/lib/utils/youtube"

export async function GET(request: Request) {
  try {
    await requireAdmin()
    const { searchParams } = new URL(request.url)
    const includeArchived = searchParams.get("archived") === "true"

    // Build where clause - if includeArchived is false, only show non-archived programs
    const whereClause: any = includeArchived
      ? {} // Show all programs (archived and non-archived)
      : { archived: false } // Only show non-archived programs

    const programs = await prisma.program.findMany({
      where: whereClause,
      include: {
        creator: { select: { name: true, email: true } },
        workoutTemplates: { select: { id: true } },
        assignments: {
          where: { status: "ACTIVE" },
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(programs)
  } catch (error: any) {
    console.error("Error fetching programs:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch programs" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin()
    const body = await request.json()

    const programData = programSchema.parse({
      title: body.title,
      description: body.description,
      category: body.category || null,
      weeks: body.weeks,
    })

    const program = await prisma.program.create({
      data: {
        ...programData,
        archived: false, // Explicitly set archived to false for new programs
        createdBy: user!.id,
      },
    })

    // Create workout templates
    for (const workout of body.workouts || []) {
      const workoutTemplate = await prisma.workoutTemplate.create({
        data: {
          programId: program.id,
          name: workout.name,
          dayIndex: workout.dayIndex,
          order: workout.order || 0,
          notes: workout.notes,
        },
      })

      // Create exercise templates
      for (const exercise of workout.exercises || []) {
        // Extract and normalize YouTube video ID
        const youtubeUrl = exercise.youtubeUrl
          ? extractYouTubeVideoId(exercise.youtubeUrl) || null
          : null

        await prisma.exerciseTemplate.create({
          data: {
            workoutTemplateId: workoutTemplate.id,
            exerciseId: exercise.exerciseId || null, // Link to exercise library if available
            name: exercise.name,
            notes: exercise.notes,
            youtubeUrl: youtubeUrl,
            sets: exercise.sets || [],
            order: exercise.order || 0,
            isWarmup: exercise.isWarmup || false,
            technique: exercise.technique || null,
            supersetGroupId: exercise.supersetGroupId || null,
          },
        })
      }
    }

    return NextResponse.json(program)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create program" },
      { status: 500 }
    )
  }
}

