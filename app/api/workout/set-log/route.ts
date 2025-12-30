import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const session = await prisma.workoutSession.findUnique({
      where: { id: body.workoutSessionId },
    })

    if (!session || session.clientId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const log = await prisma.setLog.create({
      data: {
        workoutSessionId: body.workoutSessionId,
        exerciseName: body.exerciseName,
        setNumber: body.setNumber,
        reps: body.reps,
        weight: body.weight,
        rpe: body.rpe,
        completed: body.completed || false,
        notes: body.notes,
      },
    })

    return NextResponse.json(log)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create set log" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const log = await prisma.setLog.findUnique({
      where: { id: body.id },
      include: {
        workoutSession: true,
      },
    })

    if (!log || log.workoutSession.clientId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const updated = await prisma.setLog.update({
      where: { id: body.id },
      data: {
        reps: body.reps,
        weight: body.weight,
        rpe: body.rpe,
        completed: body.completed,
        notes: body.notes,
      },
    })

    return NextResponse.json(updated)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update set log" },
      { status: 500 }
    )
  }
}


