import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"

export async function GET(
  request: Request,
  { params }: { params: { clientId: string } }
) {
  try {
    await requireAdmin()

    // Verify client exists and is a CLIENT
    const client = await prisma.user.findUnique({
      where: { id: params.clientId, role: "CLIENT" },
    })

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "30")

    const checkIns = await prisma.checkIn.findMany({
      where: {
        clientId: params.clientId,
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


