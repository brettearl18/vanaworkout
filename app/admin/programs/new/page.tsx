import { requireAdmin } from "@/lib/auth"
import { ProgramBuilder } from "@/components/app/program-builder"

export default async function NewProgramPage() {
  await requireAdmin()

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-h1 text-gradient-primary">Create New Program</h1>
      <ProgramBuilder />
    </div>
  )
}

