import { requireClient } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getYouTubeEmbedUrl } from "@/lib/utils/youtube"

export default async function ProgramPage({
  params,
}: {
  params: { id: string }
}) {
  const user = await requireClient()
  
  // requireClient() never returns null (redirects instead)
  const userId = user!.id

  // Verify user has access to this program
  const assignment = await prisma.programAssignment.findFirst({
    where: {
      programId: params.id,
      clientId: userId,
    },
    include: {
      program: {
        include: {
          workoutTemplates: {
            include: {
              exercises: true,
            },
            orderBy: {
              order: "asc",
            },
          },
        },
      },
    },
  })

  if (!assignment) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <div className="mb-6">
        <Link href="/client/home">
          <Button variant="ghost">← Back</Button>
        </Link>
      </div>

      <h1 className="mb-2 text-h1 text-gradient-primary">{assignment.program.title}</h1>
      {assignment.program.description && (
        <p className="mb-6 text-body-lg text-gray-600">{assignment.program.description}</p>
      )}

      <div className="space-y-4">
        {assignment.program.workoutTemplates.map((workout) => (
          <Card key={workout.id} variant="elevated">
            <CardHeader>
              <CardTitle className="text-h3">
                Day {workout.dayIndex + 1}: {workout.name}
              </CardTitle>
              {workout.notes && (
                <CardDescription className="text-body">{workout.notes}</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="mb-4 space-y-2">
                {workout.exercises.map((exercise) => (
                  <div key={exercise.id} className="rounded-xl border-2 border-gray-200 p-4 hover:border-primary-300 transition-colors">
                    <p className="font-semibold text-h4 mb-1">{exercise.name}</p>
                    {exercise.notes && (
                      <p className="text-sm text-gray-500">{exercise.notes}</p>
                    )}
                    {exercise.youtubeUrl && getYouTubeEmbedUrl(exercise.youtubeUrl) && (
                      <div className="my-3">
                        <div className="relative aspect-video w-full max-w-md rounded-lg overflow-hidden border">
                          <iframe
                            src={getYouTubeEmbedUrl(exercise.youtubeUrl) || undefined}
                            title={`${exercise.name} demonstration`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="absolute inset-0 w-full h-full"
                          />
                        </div>
                      </div>
                    )}
                    {Array.isArray(exercise.sets) && (
                      <div className="mt-2 text-sm">
                        {exercise.sets.map((set: any, idx: number) => (
                          <div key={idx} className="text-gray-600">
                            Set {idx + 1}: {set.reps || "—"} reps
                            {set.target && ` @ ${set.target}`}
                            {set.tempo && ` (${set.tempo})`}
                            {set.rest && ` - Rest: ${set.rest}`}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

