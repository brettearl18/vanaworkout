import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { programSchema } from "@/lib/validations/program"
import { extractYouTubeVideoId } from "@/lib/utils/youtube"

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    const body = await request.json()

    const programData = programSchema.parse({
      title: body.title,
      description: body.description,
      category: body.category || null,
      weeks: body.weeks,
    })

    // Update program
    const program = await prisma.program.update({
      where: { id: params.id },
      data: programData,
    })

    // Delete existing workouts and exercises (cascade will handle exercises)
    await prisma.workoutTemplate.deleteMany({
      where: { programId: program.id },
    })

    // Create new workout templates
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
      { error: error.message || "Failed to update program" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()

    // Check if program has active assignments
    const activeAssignments = await prisma.programAssignment.count({
      where: {
        programId: params.id,
        status: "ACTIVE",
      },
    })

    if (activeAssignments > 0) {
      return NextResponse.json(
        { error: `Cannot archive program with ${activeAssignments} active assignment(s). Please pause or complete assignments first.` },
        { status: 400 }
      )
    }

    // Archive program instead of deleting
    const program = await prisma.program.update({
      where: { id: params.id },
      data: { archived: true },
    })

    return NextResponse.json({ success: true, program })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to archive program" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    const body = await request.json()

    // Restore archived program
    if (body.action === "restore") {
      const program = await prisma.program.update({
        where: { id: params.id },
        data: { archived: false },
      })
      return NextResponse.json({ success: true, program })
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400 }
    )
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update program" },
      { status: 500 }
    )
  }
}

