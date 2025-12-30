import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const exerciseName = searchParams.get("exerciseName")
    const clientId = searchParams.get("clientId")

    if (!exerciseName) {
      return NextResponse.json({ error: "Exercise name is required" }, { status: 400 })
    }

    // Verify the clientId matches the current user (for security)
    if (clientId && clientId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Get all completed workout sessions for this client with this exercise
    const sessions = await prisma.workoutSession.findMany({
      where: {
        clientId: user.id,
        status: "COMPLETED",
        setLogs: {
          some: {
            exerciseName: exerciseName,
          },
        },
      },
      include: {
        workoutTemplate: {
          select: {
            name: true,
          },
        },
        setLogs: {
          where: {
            exerciseName: exerciseName,
            setNumber: {
              gt: 0, // Exclude exercise notes (setNumber 0)
            },
          },
          orderBy: {
            setNumber: "asc",
          },
        },
      },
      orderBy: {
        completedAt: "desc",
      },
      take: 10, // Get last 10 workouts with this exercise
    })

    // Format the response
    const history = sessions.map((session) => ({
      id: session.id,
      date: session.completedAt || session.date,
      workoutName: session.workoutTemplate?.name || "Workout",
      logs: session.setLogs.map((log) => ({
        id: log.id,
        setNumber: log.setNumber,
        reps: log.reps,
        weight: log.weight,
        rpe: log.rpe,
        completed: log.completed,
        notes: log.notes,
      })),
    }))

    return NextResponse.json(history)
  } catch (error: any) {
    console.error("Error fetching exercise history:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch exercise history" },
      { status: 500 }
    )
  }
}

