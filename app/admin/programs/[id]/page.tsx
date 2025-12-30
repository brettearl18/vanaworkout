import { requireAdmin } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { ProgramBuilder } from "@/components/app/program-builder"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, BookOpen, Calendar, Users } from "lucide-react"

export default async function EditProgramPage({
  params,
}: {
  params: { id: string }
}) {
  await requireAdmin()

  const program = await prisma.program.findUnique({
    where: { id: params.id },
    include: {
      workoutTemplates: {
        include: {
          exercises: {
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
      assignments: {
        where: { status: "ACTIVE" },
        include: {
          client: {
            select: { name: true, email: true },
          },
        },
      },
    },
  })

  if (!program) {
    notFound()
  }

  const activeAssignments = program.assignments.length
  const totalWorkouts = program.workoutTemplates.length

  return (
    <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
      {/* Hero Header */}
      <div
        className="relative py-12 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #1f1f1f 0%, #0d0d12 100%)",
          color: "#ffffff",
          borderRadius: "0 0 24px 24px"
        }}
      >
        <div className="relative z-10 max-w-7xl mx-auto">
          <Link href="/admin/programs">
            <Button
              variant="ghost"
              className="mb-6 text-white hover:bg-white/10"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Programs
            </Button>
          </Link>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.2)", color: "#ffffff" }}
              >
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.1] mb-2">
                  {program.title}
                </h1>
                <div className="flex items-center gap-4 text-[14px] opacity-90">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {program.weeks ? `${program.weeks} weeks` : "Ongoing"}
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    {totalWorkouts} {totalWorkouts === 1 ? "workout" : "workouts"}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {activeAssignments} {activeAssignments === 1 ? "active client" : "active clients"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 -mt-8 relative z-20">
        <ProgramBuilder initialProgram={program} />
      </div>
    </div>
  )
}

