import { NextResponse } from "next/server"
import { requireClient } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { checkInSchema } from "@/lib/validations/checkin"

export async function POST(request: Request) {
  try {
    const user = await requireClient()
    const body = await request.json()

    const checkInData = checkInSchema.parse({
      date: body.date ? new Date(body.date) : new Date(),
      weight: body.weight ? parseFloat(body.weight) : null,
      steps: body.steps ? parseInt(body.steps) : null,
      notes: body.notes || null,
    })

    // Check if check-in already exists for this date
    const date = checkInData.date || new Date()
    date.setHours(0, 0, 0, 0)
    const nextDay = new Date(date)
    nextDay.setDate(nextDay.getDate() + 1)

    const existing = await prisma.checkIn.findFirst({
      where: {
        clientId: user!.id,
        date: {
          gte: date,
          lt: nextDay,
        },
      },
    })

    if (existing) {
      // Update existing check-in
      const updated = await prisma.checkIn.update({
        where: { id: existing.id },
        data: {
          weight: checkInData.weight,
          steps: checkInData.steps,
          notes: checkInData.notes,
        },
      })
      return NextResponse.json(updated)
    }

    // Create new check-in
    const checkIn = await prisma.checkIn.create({
      data: {
        clientId: user!.id,
        date: checkInData.date || new Date(),
        weight: checkInData.weight,
        steps: checkInData.steps,
        notes: checkInData.notes,
      },
    })

    return NextResponse.json(checkIn)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create check-in" },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const user = await requireClient()
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "30")

    const checkIns = await prisma.checkIn.findMany({
      where: {
        clientId: user!.id,
      },
      orderBy: {
        date: "desc",
      },
      take: limit,
    })

    return NextResponse.json(checkIns)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch check-ins" },
      { status: 500 }
    )
  }
}


