"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import Link from "next/link"
import { BookOpen, Users, Plus, ArrowRight, Archive, Filter, X, RotateCcw, CheckSquare } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { PROGRAM_CATEGORIES } from "@/lib/validations/program"

interface Program {
  id: string
  title: string
  description: string | null
  category: string | null
  archived: boolean
  weeks: number | null
  createdAt: Date
  workoutTemplates: Array<{ id: string }>
  assignments: Array<{ id: string }>
}

export default function ProgramsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [programs, setPrograms] = useState<Program[]>([])
  const [filteredPrograms, setFilteredPrograms] = useState<Program[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [showArchived, setShowArchived] = useState(false)
  const [loading, setLoading] = useState(true)
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false)
  const [programToArchive, setProgramToArchive] = useState<Program | null>(null)
  const [archiving, setArchiving] = useState(false)
  const [archivedCount, setArchivedCount] = useState(0)


  useEffect(() => {
    if (selectedCategory === "all") {
      setFilteredPrograms(programs)
    } else {
      setFilteredPrograms(programs.filter((p) => p.category === selectedCategory))
    }
  }, [selectedCategory, programs])

  const fetchPrograms = async () => {
    try {
      // Fetch both active and archived to get counts
      const [activeResponse, archivedResponse] = await Promise.all([
        fetch("/api/admin/programs?archived=false"),
        fetch("/api/admin/programs?archived=true"),
      ])

      if (!activeResponse.ok || !archivedResponse.ok) {
        throw new Error("Failed to fetch programs")
      }

      const activeData = await activeResponse.json()
      const archivedData = await archivedResponse.json()

      setArchivedCount(archivedData.length)

      // Set programs based on current view
      if (showArchived) {
        setPrograms(archivedData)
        setFilteredPrograms(archivedData)
      } else {
        setPrograms(activeData)
        setFilteredPrograms(activeData)
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load programs",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPrograms()
  }, [showArchived])

  const handleArchiveClick = (program: Program) => {
    setProgramToArchive(program)
    setArchiveDialogOpen(true)
  }

  const handleArchiveConfirm = async () => {
    if (!programToArchive) return

    setArchiving(true)
    try {
      const response = await fetch(`/api/admin/programs/${programToArchive.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to archive program")
      }

      toast({
        title: "Success",
        description: "Program archived successfully",
      })

      // Refresh programs list
      await fetchPrograms()
      setArchiveDialogOpen(false)
      setProgramToArchive(null)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to archive program",
        variant: "destructive",
      })
    } finally {
      setArchiving(false)
    }
  }

  const handleRestore = async (program: Program) => {
    try {
      const response = await fetch(`/api/admin/programs/${program.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore" }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to restore program")
      }

      toast({
        title: "Success",
        description: "Program restored successfully",
      })

      await fetchPrograms()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to restore program",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
        <div className="container mx-auto px-4 sm:px-6 py-8">
          <div className="text-center py-12">
            <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>Loading programs...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div>
              <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.1] mb-2" style={{ color: "#0d0d12" }}>
                Programs
              </h1>
              <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                {showArchived
                  ? `Viewing ${archivedCount} archived program${archivedCount !== 1 ? "s" : ""}. Click the restore button to bring them back to active programs.`
                  : "Manage and create workout programs for your clients"}
              </p>
            </div>
          </div>
        <Link href="/admin/programs/new">
            <Button
              className="rounded-[10px] px-6 py-2.5 text-[14px] font-medium bg-[#007aff] text-white hover:bg-[#0056b3] transition-colors flex items-center gap-2"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Plus className="w-4 h-4" />
              Create Program
            </Button>
        </Link>
      </div>

        {/* Filter Section */}
        <Card className="mb-6 border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" style={{ color: "#666d80" }} />
                <Label className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                  Category:
                </Label>
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[200px] rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {PROGRAM_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedCategory !== "all" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                  className="flex items-center gap-2 text-[14px]"
                  style={{ color: "#666d80" }}
                >
                  <X className="w-4 h-4" />
                  Clear
                </Button>
              )}
              <div className="flex items-center gap-4 ml-auto">
                {/* Simple Checkbox Toggle */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="show-archived"
                    checked={showArchived}
                    onChange={(e) => setShowArchived(e.target.checked)}
                    className="w-4 h-4 rounded border-[#e5e7eb] text-[#007aff] focus:ring-[#007aff] cursor-pointer"
                  />
                  <Label
                    htmlFor="show-archived"
                    className="text-[14px] font-medium cursor-pointer flex items-center gap-2"
                    style={{ color: "#0d0d12" }}
                  >
                    <Archive className="w-4 h-4" style={{ color: showArchived ? "#f97316" : "#666d80" }} />
                    <span>Show archived programs</span>
                    {archivedCount > 0 && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{
                          backgroundColor: showArchived ? "#f9731610" : "#f9731610",
                          color: "#f97316",
                        }}
                      >
                        {archivedCount}
                      </span>
                    )}
                  </Label>
                </div>
                <div className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                  {filteredPrograms.length} {filteredPrograms.length === 1 ? "program" : "programs"}
                  {showArchived && (
                    <span className="text-[12px] font-normal ml-1" style={{ color: "#666d80" }}>
                      (archived)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {filteredPrograms.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((program) => (
              <Card
                key={program.id}
                className="border-0 shadow-md rounded-[16px] overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
                style={{ backgroundColor: "#ffffff" }}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-[10px] flex items-center justify-center" style={{ backgroundColor: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}>
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-2">
                      {program.archived ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRestore(program)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50 rounded-[8px] p-2"
                          title="Restore program"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleArchiveClick(program)}
                          className="text-orange-500 hover:text-orange-700 hover:bg-orange-50 rounded-[8px] p-2"
                          title="Archive program"
                        >
                          <Archive className="w-4 h-4" />
                        </Button>
                      )}
                      <Link href={`/admin/programs/${program.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[14px] font-medium rounded-[8px] text-[#007aff] hover:bg-[#e0f0ff]"
                        >
                          View <ArrowRight className="ml-1 w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 mb-2">
                    <CardTitle className="text-[20px] font-medium leading-[26px] flex-1" style={{ color: "#0d0d12" }}>
                      {program.title}
                    </CardTitle>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {program.category && (
                      <span
                        className="inline-block px-2 py-1 rounded-[6px] text-[12px] font-medium"
                        style={{ backgroundColor: "#007aff10", color: "#007aff" }}
                      >
                        {program.category.charAt(0).toUpperCase() + program.category.slice(1).replace(/-/g, " ")}
                      </span>
                    )}
                    {program.archived && (
                      <span
                        className="inline-block px-2 py-1 rounded-[6px] text-[12px] font-medium"
                        style={{ backgroundColor: "#f9731610", color: "#f97316" }}
                      >
                        Archived
                      </span>
                    )}
                  </div>
                  {program.description && (
                    <CardDescription className="text-[14px] font-normal leading-[20px] line-clamp-2" style={{ color: "#666d80" }}>
                      {program.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6 pt-4 border-t border-[#e5e7eb]">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4" style={{ color: "#666d80" }} />
                      <span className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                        {program.workoutTemplates.length}
                      </span>
                      <span className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                        {program.workoutTemplates.length === 1 ? "workout" : "workouts"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" style={{ color: "#666d80" }} />
                      <span className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                        {program.assignments.length}
                      </span>
                      <span className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                        {program.assignments.length === 1 ? "assignment" : "assignments"}
                      </span>
                    </div>
                </div>
                </CardContent>
              </Card>
            ))}
              </div>
        ) : (
          <Card
            className="border-0 shadow-md rounded-[16px] text-center py-12"
            style={{ backgroundColor: "#ffffff" }}
          >
            <CardContent>
              <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
              <CardTitle className="text-[20px] font-medium mb-2" style={{ color: "#0d0d12" }}>
                {showArchived
                  ? "No archived programs"
                  : selectedCategory !== "all"
                  ? "No programs in this category"
                  : "No programs yet"}
              </CardTitle>
              <CardDescription className="text-[14px] font-normal mb-6" style={{ color: "#666d80" }}>
                {showArchived
                  ? "Archived programs are hidden from the main list. When you archive a program, it will appear here and can be restored at any time."
                  : selectedCategory !== "all"
                  ? "Try selecting a different category or create a new program"
                  : "Create your first program to get started"}
              </CardDescription>
              {selectedCategory !== "all" ? (
                <Button
                  variant="outline"
                  onClick={() => setSelectedCategory("all")}
                  className="rounded-[10px] px-6 py-2.5 text-[14px] font-medium border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Show All Programs
                </Button>
              ) : (
                <Link href="/admin/programs/new">
                  <Button
                    className="rounded-[10px] px-6 py-2.5 text-[14px] font-medium bg-[#007aff] text-white hover:bg-[#0056b3] transition-colors flex items-center gap-2 mx-auto"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    <Plus className="w-4 h-4" />
                    Create Program
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Archive Confirmation Dialog */}
      <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <AlertDialogContent style={{ fontFamily: "Poppins, sans-serif" }}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[20px] font-semibold" style={{ color: "#0d0d12" }}>
              Archive Program
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[14px] font-normal" style={{ color: "#666d80" }}>
              Are you sure you want to archive "{programToArchive?.title}"? Archived programs are hidden from the main list but can be restored later.
              {programToArchive && programToArchive.assignments.length > 0 && (
                <span className="block mt-2 text-orange-500">
                  Warning: This program has {programToArchive.assignments.length} active assignment(s) and cannot be archived. Please pause or complete assignments first.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setArchiveDialogOpen(false)
                setProgramToArchive(null)
              }}
              className="rounded-[10px]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleArchiveConfirm}
              disabled={archiving || (programToArchive?.assignments.length || 0) > 0}
              className="rounded-[10px] bg-orange-500 hover:bg-orange-600 text-white"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              {archiving ? "Archiving..." : "Archive"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
