import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const session = await prisma.workoutSession.findUnique({
      where: { id: params.id },
    })

    if (!session || session.clientId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const updated = await prisma.workoutSession.update({
      where: { id: params.id },
      data: {
        status: body.status,
        startedAt: body.startedAt ? new Date(body.startedAt) : undefined,
        completedAt: body.completedAt ? new Date(body.completedAt) : undefined,
        notes: body.notes,
      },
      include: {
        workoutTemplate: {
          include: {
            exercises: true,
          },
        },
        setLogs: true,
      },
    })

    return NextResponse.json(updated)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update session" },
      { status: 500 }
    )
  }
}


