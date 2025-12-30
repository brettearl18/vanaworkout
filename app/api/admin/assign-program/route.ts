import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { programAssignmentSchema } from "@/lib/validations/program"

export async function POST(request: Request) {
  try {
    await requireAdmin()
    const body = await request.json()

    const assignmentData = programAssignmentSchema.parse({
      programId: body.programId,
      clientId: body.clientId,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
    })

    // If removeExistingAssignments is true, deactivate all existing active assignments
    if (body.removeExistingAssignments) {
      await prisma.programAssignment.updateMany({
        where: {
          clientId: assignmentData.clientId,
          status: "ACTIVE",
        },
        data: {
          status: "PAUSED",
        },
      })
    }

    // Check if assignment already exists
    const existing = await prisma.programAssignment.findUnique({
      where: {
        programId_clientId: {
          programId: assignmentData.programId,
          clientId: assignmentData.clientId,
        },
      },
    })

    if (existing) {
      // Update existing assignment
      const assignment = await prisma.programAssignment.update({
        where: { id: existing.id },
        data: {
          status: "ACTIVE",
          startDate: assignmentData.startDate || new Date(),
        },
      })

      // Create workout sessions for all workouts in the program
      const sessionsCreated = await createWorkoutSessions(
        assignmentData.clientId,
        assignmentData.programId
      )

      return NextResponse.json({
        ...assignment,
        sessionsCreated: sessionsCreated || 0,
      })
    }

    // Create new assignment
    const assignment = await prisma.programAssignment.create({
      data: {
        ...assignmentData,
        startDate: assignmentData.startDate || new Date(),
      },
    })

    // Create workout sessions for all workouts in the program
    const sessionsCreated = await createWorkoutSessions(
      assignmentData.clientId,
      assignmentData.programId
    )

    return NextResponse.json({
      ...assignment,
      sessionsCreated: sessionsCreated || 0,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to assign program" },
      { status: 500 }
    )
  }
}

async function createWorkoutSessions(clientId: string, programId: string) {
  const program = await prisma.program.findUnique({
    where: { id: programId },
    include: {
      workoutTemplates: {
        orderBy: { dayIndex: "asc" },
      },
    },
  })

  if (!program || program.workoutTemplates.length === 0) {
    return
  }

  // Create a workout session for each workout template
  // For MVP, we'll create sessions for the next 4 weeks (or program.weeks if specified)
  const weeks = program.weeks || 4
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let sessionsCreated = 0

  for (let week = 0; week < weeks; week++) {
    for (const workout of program.workoutTemplates) {
      const sessionDate = new Date(today)
      sessionDate.setDate(sessionDate.getDate() + week * 7 + workout.dayIndex)

      // Check if session already exists to avoid duplicates
      const existing = await prisma.workoutSession.findFirst({
        where: {
          clientId,
          workoutTemplateId: workout.id,
          date: sessionDate,
        },
      })

      if (!existing) {
        await prisma.workoutSession.create({
          data: {
            clientId,
            workoutTemplateId: workout.id,
            date: sessionDate,
            status: "NOT_STARTED",
          },
        })
        sessionsCreated++
      }
    }
  }

  return sessionsCreated
}


