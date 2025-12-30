import { getCurrentUser, requireClient } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { WorkoutSessionClient } from "@/components/app/workout-session-client"
import { notFound } from "next/navigation"

export default async function WorkoutPage({
  params,
}: {
  params: { id: string }
}) {
  const user = await requireClient()
  
  const userId = user!.id

  const session = await prisma.workoutSession.findUnique({
    where: {
      id: params.id,
    },
    include: {
      workoutTemplate: {
        include: {
          exercises: {
            orderBy: {
              order: "asc",
            },
          },
        },
      },
      setLogs: true,
    },
  })

  if (!session || session.clientId !== userId) {
    notFound()
  }

  return <WorkoutSessionClient session={session} />
}

