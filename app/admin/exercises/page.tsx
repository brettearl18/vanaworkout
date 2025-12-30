"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import {
  Search,
  Plus,
  Filter,
  Upload,
  Edit,
  Trash2,
  Database,
  X,
  Check,
} from "lucide-react"
import { MUSCLE_GROUPS, EQUIPMENT_TYPES, EXERCISE_CATEGORIES } from "@/lib/validations/exercise"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"

interface Exercise {
  id: string
  name: string
  description?: string | null
  primaryMuscle?: string | null
  secondaryMuscles: string[]
  equipment?: string | null
  category?: string | null
  instructions?: string | null
  youtubeUrl?: string | null
  imageUrl?: string | null
  tags: string[]
  injuryConsiderations?: string | null
  createdAt: Date
  updatedAt: Date
}

export default function ExercisesPage() {
  // This page uses the admin layout from app/admin/layout.tsx
  const router = useRouter()
  const { toast } = useToast()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([])
  const [selectedEquipment, setSelectedEquipment] = useState<string>("")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [showMuscleFilter, setShowMuscleFilter] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showBulkImportDialog, setShowBulkImportDialog] = useState(false)
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [bulkImportText, setBulkImportText] = useState("")

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    primaryMuscle: "",
    secondaryMuscles: [] as string[],
    equipment: "",
    category: "",
    instructions: "",
    youtubeUrl: "",
    imageUrl: "",
    tags: [] as string[],
    injuryConsiderations: "",
  })

  useEffect(() => {
    fetchExercises()
  }, [searchQuery, selectedMuscles, selectedEquipment, selectedCategory])

  const fetchExercises = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)
      if (selectedMuscles.length > 0) {
        params.append("muscles", selectedMuscles.join(","))
      }
      if (selectedEquipment) params.append("equipment", selectedEquipment)
      if (selectedCategory) params.append("category", selectedCategory)

      const response = await fetch(`/api/admin/exercises?${params.toString()}`)
      if (!response.ok) throw new Error("Failed to fetch exercises")
      const data = await response.json()
      setExercises(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load exercises",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles((prev) =>
      prev.includes(muscle) ? prev.filter((m) => m !== muscle) : [...prev, muscle]
    )
  }

  const handleCreate = async () => {
    try {
      const response = await fetch("/api/admin/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          secondaryMuscles: formData.secondaryMuscles,
          tags: formData.tags,
        }),
      })

      if (!response.ok) throw new Error("Failed to create exercise")

      toast({
        title: "Success",
        description: "Exercise created successfully",
      })

      setShowCreateDialog(false)
      resetForm()
      fetchExercises()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create exercise",
        variant: "destructive",
      })
    }
  }

  const handleUpdate = async () => {
    if (!editingExercise) return

    try {
      const response = await fetch(`/api/admin/exercises/${editingExercise.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          secondaryMuscles: formData.secondaryMuscles,
          tags: formData.tags,
        }),
      })

      if (!response.ok) throw new Error("Failed to update exercise")

      toast({
        title: "Success",
        description: "Exercise updated successfully",
      })

      setEditingExercise(null)
      resetForm()
      fetchExercises()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update exercise",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this exercise?")) return

    try {
      const response = await fetch(`/api/admin/exercises/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete exercise")

      toast({
        title: "Success",
        description: "Exercise deleted successfully",
      })

      fetchExercises()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete exercise",
        variant: "destructive",
      })
    }
  }

  const handleBulkImport = async () => {
    try {
      // Parse JSON or CSV
      let exercisesToImport: any[] = []

      if (bulkImportText.trim().startsWith("[")) {
        // JSON format
        exercisesToImport = JSON.parse(bulkImportText)
      } else {
        // CSV format - simple parsing
        const lines = bulkImportText.trim().split("\n")
        const headers = lines[0].split(",").map((h) => h.trim())
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v) => v.trim())
          const exercise: any = {}
          headers.forEach((header, index) => {
            exercise[header] = values[index] || ""
          })
          exercisesToImport.push(exercise)
        }
      }

      const response = await fetch("/api/admin/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(exercisesToImport),
      })

      if (!response.ok) throw new Error("Failed to import exercises")

      const result = await response.json()
      toast({
        title: "Success",
        description: `Successfully imported ${result.count} exercises`,
      })

      setShowBulkImportDialog(false)
      setBulkImportText("")
      fetchExercises()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to import exercises",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      primaryMuscle: "",
      secondaryMuscles: [],
      equipment: "",
      category: "",
      instructions: "",
      youtubeUrl: "",
      imageUrl: "",
      tags: [],
      injuryConsiderations: "",
    })
  }

  const openEditDialog = (exercise: Exercise) => {
    setEditingExercise(exercise)
    setFormData({
      name: exercise.name,
      description: exercise.description || "",
      primaryMuscle: exercise.primaryMuscle || "",
      secondaryMuscles: exercise.secondaryMuscles || [],
      equipment: exercise.equipment || "",
      category: exercise.category || "",
      instructions: exercise.instructions || "",
      youtubeUrl: exercise.youtubeUrl || "",
      imageUrl: exercise.imageUrl || "",
      tags: exercise.tags || [],
      injuryConsiderations: exercise.injuryConsiderations || "",
    })
  }

  return (
    <div className="min-h-screen" style={{ fontFamily: "Poppins, sans-serif", backgroundColor: "#f9fafb" }}>
      <div className="container mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-semibold leading-[40px] mb-2" style={{ color: "#0d0d12" }}>
              Exercise Library
            </h1>
            <p className="text-[14px] font-normal leading-[20px]" style={{ color: "#666d80" }}>
              Manage your exercise database and build programs faster
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Dialog open={showBulkImportDialog} onOpenChange={setShowBulkImportDialog}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 px-4 py-2 rounded-[10px]"
                  style={{ borderColor: "#e5e7eb", color: "#1f1f1f" }}
                >
                  <Upload className="w-4 h-4" />
                  Bulk Import
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl" style={{ fontFamily: "Poppins, sans-serif" }}>
                <DialogHeader>
                  <DialogTitle className="text-[20px] font-semibold" style={{ color: "#0d0d12" }}>
                    Bulk Import Exercises
                  </DialogTitle>
                  <DialogDescription className="text-[14px]" style={{ color: "#666d80" }}>
                    Import multiple exercises at once. Supports JSON array or CSV format.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      Exercise Data (JSON or CSV)
                    </Label>
                    <Textarea
                      value={bulkImportText}
                      onChange={(e) => setBulkImportText(e.target.value)}
                      placeholder='JSON: [{"name": "Bench Press", "primaryMuscle": "chest", ...}]\n\nCSV: name,primaryMuscle,equipment\nBench Press,chest,barbell'
                      className="min-h-[300px] font-mono text-sm"
                      style={{
                        borderColor: "#e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowBulkImportDialog(false)}
                      style={{ borderColor: "#e5e7eb" }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleBulkImport}
                      style={{ backgroundColor: "#1f1f1f", color: "#ffffff" }}
                    >
                      Import Exercises
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showCreateDialog || editingExercise !== null} onOpenChange={(open) => {
              if (!open) {
                setShowCreateDialog(false)
                setEditingExercise(null)
                resetForm()
              }
            }}>
              <DialogTrigger asChild>
                <Button
                  className="flex items-center gap-2 px-4 py-2 rounded-[10px]"
                  style={{ backgroundColor: "#1f1f1f", color: "#ffffff" }}
                  onClick={() => setShowCreateDialog(true)}
                >
                  <Plus className="w-4 h-4" />
                  Add Exercise
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ fontFamily: "Poppins, sans-serif" }}>
                <DialogHeader>
                  <DialogTitle className="text-[20px] font-semibold" style={{ color: "#0d0d12" }}>
                    {editingExercise ? "Edit Exercise" : "Create Exercise"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      Exercise Name *
                    </Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Bench Press"
                      style={{
                        borderColor: "#e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                        Primary Muscle
                      </Label>
                      <Select
                        value={formData.primaryMuscle}
                        onValueChange={(value) => setFormData({ ...formData, primaryMuscle: value })}
                      >
                        <SelectTrigger style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}>
                          <SelectValue placeholder="Select muscle" />
                        </SelectTrigger>
                        <SelectContent>
                          {MUSCLE_GROUPS.map((muscle) => (
                            <SelectItem key={muscle} value={muscle}>
                              {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                        Equipment
                      </Label>
                      <Select
                        value={formData.equipment}
                        onValueChange={(value) => setFormData({ ...formData, equipment: value })}
                      >
                        <SelectTrigger style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}>
                          <SelectValue placeholder="Select equipment" />
                        </SelectTrigger>
                        <SelectContent>
                          {EQUIPMENT_TYPES.map((eq) => (
                            <SelectItem key={eq} value={eq}>
                              {eq.charAt(0).toUpperCase() + eq.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      Secondary Muscles
                    </Label>
                    <div className="border rounded-[8px] p-3 max-h-[200px] overflow-y-auto" style={{ borderColor: "#e5e7eb" }}>
                      <div className="grid grid-cols-2 gap-2">
                        {MUSCLE_GROUPS.map((muscle) => (
                          <div key={muscle} className="flex items-center space-x-2">
                            <Checkbox
                              id={`secondary-${muscle}`}
                              checked={formData.secondaryMuscles.includes(muscle)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFormData({
                                    ...formData,
                                    secondaryMuscles: [...formData.secondaryMuscles, muscle],
                                  })
                                } else {
                                  setFormData({
                                    ...formData,
                                    secondaryMuscles: formData.secondaryMuscles.filter((m) => m !== muscle),
                                  })
                                }
                              }}
                            />
                            <Label
                              htmlFor={`secondary-${muscle}`}
                              className="text-[13px] font-normal cursor-pointer"
                              style={{ color: "#0d0d12" }}
                            >
                              {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="text-[12px] font-normal mt-1" style={{ color: "#666d80" }}>
                      Select additional muscle groups targeted by this exercise
                    </p>
                  </div>

                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      Description
                    </Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description of the exercise"
                      rows={3}
                      style={{
                        borderColor: "#e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                  </div>

                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      YouTube URL
                    </Label>
                    <Input
                      value={formData.youtubeUrl}
                      onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=..."
                      style={{
                        borderColor: "#e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                  </div>

                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      Instructions
                    </Label>
                    <Textarea
                      value={formData.instructions}
                      onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                      placeholder="Step-by-step instructions"
                      rows={4}
                      style={{
                        borderColor: "#e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                  </div>

                  <div>
                    <Label className="text-[14px] font-medium mb-2 block" style={{ color: "#0d0d12" }}>
                      Injury Considerations (for future AI integration)
                    </Label>
                    <Textarea
                      value={formData.injuryConsiderations}
                      onChange={(e) => setFormData({ ...formData, injuryConsiderations: e.target.value })}
                      placeholder="Notes about injuries, contraindications, modifications..."
                      rows={3}
                      style={{
                        borderColor: "#e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowCreateDialog(false)
                        setEditingExercise(null)
                        resetForm()
                      }}
                      style={{ borderColor: "#e5e7eb" }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={editingExercise ? handleUpdate : handleCreate}
                      style={{ backgroundColor: "#1f1f1f", color: "#ffffff" }}
                    >
                      {editingExercise ? "Update" : "Create"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6 border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: "#666d80" }} />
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
              <Dialog open={showMuscleFilter} onOpenChange={setShowMuscleFilter}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full md:w-[200px] justify-between"
                    style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}
                  >
                    <span className="text-[14px] font-normal" style={{ color: selectedMuscles.length > 0 ? "#0d0d12" : "#666d80" }}>
                      {selectedMuscles.length === 0
                        ? "All Muscles"
                        : selectedMuscles.length === 1
                        ? MUSCLE_GROUPS.find((m) => m === selectedMuscles[0])?.charAt(0).toUpperCase() + MUSCLE_GROUPS.find((m) => m === selectedMuscles[0])?.slice(1)
                        : `${selectedMuscles.length} muscles selected`}
                    </span>
                    <Filter className="w-4 h-4" style={{ color: "#666d80" }} />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[300px]" style={{ fontFamily: "Poppins, sans-serif" }}>
                  <DialogHeader>
                    <DialogTitle className="text-[18px] font-semibold" style={{ color: "#0d0d12" }}>
                      Filter by Muscles
                    </DialogTitle>
                    <DialogDescription className="text-[12px] font-normal" style={{ color: "#666d80" }}>
                      Select one or more muscle groups. Searches both primary and secondary muscles.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto py-4">
                    {MUSCLE_GROUPS.map((muscle) => (
                      <div key={muscle} className="flex items-center space-x-3">
                        <Checkbox
                          id={`filter-muscle-${muscle}`}
                          checked={selectedMuscles.includes(muscle)}
                          onCheckedChange={() => toggleMuscle(muscle)}
                        />
                        <Label
                          htmlFor={`filter-muscle-${muscle}`}
                          className="text-[14px] font-normal cursor-pointer flex-1"
                          style={{ color: "#0d0d12" }}
                        >
                          {muscle.charAt(0).toUpperCase() + muscle.slice(1)}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: "#e5e7eb" }}>
                    {selectedMuscles.length > 0 && (
                      <Button
                        variant="ghost"
                        onClick={() => setSelectedMuscles([])}
                        className="text-[14px]"
                        style={{ color: "#666d80" }}
                      >
                        Clear all
                      </Button>
                    )}
                    <Button
                      onClick={() => setShowMuscleFilter(false)}
                      className="text-[14px]"
                      style={{ backgroundColor: "#1f1f1f", color: "#ffffff" }}
                    >
                      Apply
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Select value={selectedEquipment || "all"} onValueChange={(value) => setSelectedEquipment(value === "all" ? "" : value)}>
                <SelectTrigger className="w-full md:w-[180px]" style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}>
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
              {(selectedMuscles.length > 0 || selectedEquipment || searchQuery) && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearchQuery("")
                    setSelectedMuscles([])
                    setSelectedEquipment("")
                    setSelectedCategory("")
                  }}
                  className="flex items-center gap-2"
                  style={{ color: "#666d80" }}
                >
                  <X className="w-4 h-4" />
                  Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Exercises Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>Loading exercises...</p>
          </div>
        ) : exercises.length === 0 ? (
          <Card className="border-0 shadow-md" style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}>
            <CardContent className="p-12 text-center">
              <Database className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: "#666d80" }} />
              <p className="text-[16px] font-medium mb-2" style={{ color: "#0d0d12" }}>No exercises found</p>
              <p className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                {searchQuery || selectedMuscle || selectedEquipment
                  ? "Try adjusting your filters"
                  : "Get started by creating your first exercise"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {exercises.map((exercise) => (
              <Card
                key={exercise.id}
                className="border-0 shadow-md hover:shadow-lg transition-all"
                style={{ backgroundColor: "#ffffff", borderRadius: "16px" }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-[18px] font-semibold mb-1" style={{ color: "#0d0d12" }}>
                        {exercise.name}
                      </CardTitle>
                      <div className="flex flex-wrap gap-2">
                        {exercise.primaryMuscle && (
                          <span
                            className="inline-block px-2 py-1 rounded-[6px] text-[12px] font-medium"
                            style={{ backgroundColor: "#007aff10", color: "#007aff" }}
                          >
                            {exercise.primaryMuscle}
                          </span>
                        )}
                        {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
                          exercise.secondaryMuscles.map((muscle) => (
                            <span
                              key={muscle}
                              className="inline-block px-2 py-1 rounded-[6px] text-[12px] font-normal"
                              style={{ backgroundColor: "#f9fafb", color: "#666d80" }}
                            >
                              {muscle}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(exercise)}
                        className="p-2"
                        style={{ color: "#666d80" }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(exercise.id)}
                        className="p-2"
                        style={{ color: "#ef5c5c" }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {exercise.description && (
                    <p className="text-[14px] font-normal mb-3" style={{ color: "#666d80" }}>
                      {exercise.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {exercise.equipment && (
                      <span
                        className="px-2 py-1 rounded-[6px] text-[12px] font-normal"
                        style={{ backgroundColor: "#f9fafb", color: "#666d80" }}
                      >
                        {exercise.equipment}
                      </span>
                    )}
                    {exercise.category && (
                      <span
                        className="px-2 py-1 rounded-[6px] text-[12px] font-normal"
                        style={{ backgroundColor: "#f9fafb", color: "#666d80" }}
                      >
                        {exercise.category}
                      </span>
                    )}
                  </div>
                  {exercise.youtubeUrl && (
                    <div className="mt-3">
                      <iframe
                        width="100%"
                        height="150"
                        src={`https://www.youtube.com/embed/${exercise.youtubeUrl}`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="rounded-[8px]"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

