"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Check, X } from "lucide-react"
import { MUSCLE_GROUPS, EQUIPMENT_TYPES } from "@/lib/validations/exercise"

interface Exercise {
  id: string
  name: string
  description?: string | null
  primaryMuscle?: string | null
  equipment?: string | null
  youtubeUrl?: string | null
}

interface ExerciseSelectorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (exercise: Exercise) => void
  selectedMuscle?: string
}

export function ExerciseSelector({ open, onOpenChange, onSelect, selectedMuscle }: ExerciseSelectorProps) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterMuscle, setFilterMuscle] = useState(selectedMuscle || "")
  const [filterEquipment, setFilterEquipment] = useState("")

  useEffect(() => {
    if (open) {
      fetchExercises()
    }
  }, [open, searchQuery, filterMuscle, filterEquipment])

  const fetchExercises = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)
      if (filterMuscle) params.append("primaryMuscle", filterMuscle)
      if (filterEquipment) params.append("equipment", filterEquipment)

      const response = await fetch(`/api/admin/exercises?${params.toString()}`)
      if (!response.ok) throw new Error("Failed to fetch exercises")
      const data = await response.json()
      setExercises(data)
    } catch (error) {
      console.error("Failed to fetch exercises:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (exercise: Exercise) => {
    onSelect(exercise)
    onOpenChange(false)
    // Reset filters
    setSearchQuery("")
    setFilterMuscle("")
    setFilterEquipment("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col" style={{ fontFamily: "Poppins, sans-serif" }}>
        <DialogHeader>
          <DialogTitle className="text-[20px] font-semibold" style={{ color: "#0d0d12" }}>
            Select Exercise from Library
          </DialogTitle>
          <DialogDescription className="text-[14px]" style={{ color: "#666d80" }}>
            Choose an exercise from your library to add to this workout
          </DialogDescription>
        </DialogHeader>

        {/* Search and Filters */}
        <div className="space-y-3 pb-4 border-b" style={{ borderColor: "#e5e7eb" }}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: "#666d80" }} />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exercises..."
              className="pl-10"
              style={{
                borderColor: "#e5e7eb",
                borderRadius: "8px",
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select value={filterMuscle || "all"} onValueChange={(value) => setFilterMuscle(value === "all" ? "" : value)}>
              <SelectTrigger style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}>
                <SelectValue placeholder="All Muscles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Muscles</SelectItem>
                {MUSCLE_GROUPS.map((muscle) => (
                  <SelectItem key={muscle} value={muscle}>
                    {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterEquipment || "all"} onValueChange={(value) => setFilterEquipment(value === "all" ? "" : value)}>
              <SelectTrigger style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}>
                <SelectValue placeholder="All Equipment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Equipment</SelectItem>
                {EQUIPMENT_TYPES.map((eq) => (
                  <SelectItem key={eq} value={eq}>
                    {eq.charAt(0).toUpperCase() + eq.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Exercise List */}
        <div className="flex-1 overflow-y-auto space-y-2 mt-4">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>Loading exercises...</p>
            </div>
          ) : exercises.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                No exercises found. Try adjusting your search or filters.
              </p>
            </div>
          ) : (
            exercises.map((exercise) => (
              <button
                key={exercise.id}
                onClick={() => handleSelect(exercise)}
                className="w-full text-left p-4 rounded-[12px] border hover:border-[#007aff] hover:shadow-sm transition-all group"
                style={{
                  backgroundColor: "#f9fafb",
                  borderColor: "#e5e7eb",
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-[16px] font-semibold mb-1" style={{ color: "#0d0d12" }}>
                      {exercise.name}
                    </p>
                    {exercise.description && (
                      <p className="text-[14px] font-normal mb-2" style={{ color: "#666d80" }}>
                        {exercise.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {exercise.primaryMuscle && (
                        <span
                          className="px-2 py-1 rounded-[6px] text-[12px] font-medium"
                          style={{ backgroundColor: "#007aff10", color: "#007aff" }}
                        >
                          {exercise.primaryMuscle}
                        </span>
                      )}
                      {exercise.equipment && (
                        <span
                          className="px-2 py-1 rounded-[6px] text-[12px] font-normal"
                          style={{ backgroundColor: "#f9fafb", color: "#666d80" }}
                        >
                          {exercise.equipment}
                        </span>
                      )}
                    </div>
                  </div>
                  <Check className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#007aff" }} />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex justify-end pt-4 border-t" style={{ borderColor: "#e5e7eb" }}>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            style={{ borderColor: "#e5e7eb" }}
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


