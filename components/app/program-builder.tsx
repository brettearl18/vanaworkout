"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { programSchema, workoutTemplateSchema, exerciseTemplateSchema } from "@/lib/validations/program"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PROGRAM_CATEGORIES } from "@/lib/validations/program"
import { useToast } from "@/components/ui/use-toast"
import { Plus, Trash2, Database, Link2, Upload, FileJson } from "lucide-react"
import type { Program, WorkoutTemplate, ExerciseTemplate } from "@prisma/client"
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from "@/lib/utils/youtube"
import { ExerciseSelector } from "./exercise-selector"

interface ProgramWithRelations extends Program {
  workoutTemplates: (WorkoutTemplate & {
    exercises: ExerciseTemplate[]
  })[]
}

export function ProgramBuilder({
  initialProgram,
}: {
  initialProgram?: ProgramWithRelations
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)
  const [workouts, setWorkouts] = useState(
    initialProgram?.workoutTemplates.map(workout => ({
      ...workout,
      exercises: workout.exercises.map(exercise => ({
        ...exercise,
        isWarmup: exercise.isWarmup ?? false,
        technique: exercise.technique ?? null,
        supersetGroupId: exercise.supersetGroupId ?? null,
      }))
    })) || []
  )
  const [showExerciseSelector, setShowExerciseSelector] = useState(false)
  const [selectedWorkoutIndex, setSelectedWorkoutIndex] = useState<number | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [showJsonPaste, setShowJsonPaste] = useState(false)
  const [jsonPasteText, setJsonPasteText] = useState("")

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(programSchema),
    defaultValues: initialProgram
      ? {
          title: initialProgram.title,
          description: initialProgram.description || "",
          category: initialProgram.category || null,
          weeks: initialProgram.weeks || undefined,
        }
      : {
          title: "",
          description: "",
          category: null,
          weeks: undefined,
        },
  })

  const addWorkout = () => {
    setWorkouts([
      ...workouts,
      {
        id: `temp-${Date.now()}`,
        name: "",
        dayIndex: workouts.length,
        order: workouts.length,
        notes: "",
        exercises: [],
      } as any,
    ])
  }

  const removeWorkout = (index: number) => {
    setWorkouts(workouts.filter((_, i) => i !== index))
  }

  const updateWorkout = (index: number, updates: any) => {
    setWorkouts(
      workouts.map((w, i) => (i === index ? { ...w, ...updates } : w))
    )
  }

  const addExercise = (workoutIndex: number) => {
    const workout = workouts[workoutIndex]
    updateWorkout(workoutIndex, {
      exercises: [
        ...workout.exercises,
        {
          id: `temp-${Date.now()}`,
          name: "",
          notes: "",
          youtubeUrl: null,
          sets: [{ reps: undefined, target: "", tempo: "", rest: "" }],
          order: workout.exercises.length,
          isWarmup: false,
          technique: null,
          supersetGroupId: null,
        } as any,
      ],
    })
  }

  const openExerciseSelector = (workoutIndex: number) => {
    setSelectedWorkoutIndex(workoutIndex)
    setShowExerciseSelector(true)
  }

  const handleExerciseSelect = (exercise: any) => {
    if (selectedWorkoutIndex === null) return

    const workout = workouts[selectedWorkoutIndex]
    updateWorkout(selectedWorkoutIndex, {
      exercises: [
        ...workout.exercises,
        {
          id: `temp-${Date.now()}`,
          exerciseId: exercise.id, // Link to exercise library
          name: exercise.name,
          notes: "",
          youtubeUrl: exercise.youtubeUrl || null,
          sets: [{ reps: undefined, target: "", tempo: "", rest: "" }],
          order: workout.exercises.length,
          isWarmup: false,
          technique: null,
          supersetGroupId: null,
        } as any,
      ],
    })

    toast({
      title: "Exercise Added",
      description: `${exercise.name} added from library`,
    })
  }

  // Generate a unique superset group ID
  const generateSupersetGroupId = () => `superset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  // Get all exercises in the same superset group
  const getSupersetGroup = (workoutIndex: number, supersetGroupId: string | null) => {
    if (!supersetGroupId) return []
    const workout = workouts[workoutIndex]
    return workout.exercises.filter((ex: any) => ex.supersetGroupId === supersetGroupId)
  }

  // Handle technique change - if superset is selected, create/assign group ID
  const handleTechniqueChange = (workoutIndex: number, exerciseIndex: number, technique: string | null) => {
    const workout = workouts[workoutIndex]
    const exercise = workout.exercises[exerciseIndex]
    
    if (technique === "superset") {
      // If no group ID exists, create one
      if (!exercise.supersetGroupId) {
        const groupId = generateSupersetGroupId()
        updateExercise(workoutIndex, exerciseIndex, {
          technique: "superset",
          supersetGroupId: groupId,
        })
      } else {
        updateExercise(workoutIndex, exerciseIndex, { technique: "superset" })
      }
    } else {
      // For non-superset techniques, clear the group ID
      updateExercise(workoutIndex, exerciseIndex, {
        technique: technique || null,
        supersetGroupId: null,
      })
    }
  }

  // Link exercise to an existing superset group
  const linkToSupersetGroup = (workoutIndex: number, exerciseIndex: number, groupId: string) => {
    updateExercise(workoutIndex, exerciseIndex, {
      technique: "superset",
      supersetGroupId: groupId,
    })
  }

  const removeExercise = (workoutIndex: number, exerciseIndex: number) => {
    const workout = workouts[workoutIndex]
    updateWorkout(workoutIndex, {
      exercises: workout.exercises.filter((_, i) => i !== exerciseIndex),
    })
  }

  const updateExercise = (
    workoutIndex: number,
    exerciseIndex: number,
    updates: any
  ) => {
    const workout = workouts[workoutIndex]
    const exercise = workout.exercises[exerciseIndex]
    updateWorkout(workoutIndex, {
      exercises: workout.exercises.map((e, i) =>
        i === exerciseIndex ? { ...e, ...updates } : e
      ),
    })
  }

  const addSet = (workoutIndex: number, exerciseIndex: number) => {
    const workout = workouts[workoutIndex]
    const exercise = workout.exercises[exerciseIndex]
    const currentSets = Array.isArray(exercise.sets) ? exercise.sets : []
    updateExercise(workoutIndex, exerciseIndex, {
      sets: [...currentSets, { reps: undefined, target: "", tempo: "", rest: "" }],
    })
  }

  const removeSet = (
    workoutIndex: number,
    exerciseIndex: number,
    setIndex: number
  ) => {
    const workout = workouts[workoutIndex]
    const exercise = workout.exercises[exerciseIndex]
    const currentSets = Array.isArray(exercise.sets) ? exercise.sets : []
    updateExercise(workoutIndex, exerciseIndex, {
      sets: currentSets.filter((_, i) => i !== setIndex),
    })
  }

  const updateSet = (
    workoutIndex: number,
    exerciseIndex: number,
    setIndex: number,
    updates: any
  ) => {
    const workout = workouts[workoutIndex]
    const exercise = workout.exercises[exerciseIndex]
    const currentSets = Array.isArray(exercise.sets) ? exercise.sets : []
    const newSets = currentSets.map((s: any, i: number) =>
      i === setIndex ? { ...s, ...updates } : s
    )
    updateExercise(workoutIndex, exerciseIndex, { sets: newSets })
  }

  const processJsonData = (jsonData: any) => {
    // Validate basic structure
    if (!jsonData.title) {
      throw new Error("JSON must contain a 'title' field")
    }

      // Update form values using react-hook-form
      setValue("title", jsonData.title)
      setValue("description", jsonData.description || "")
      setValue("category", jsonData.category || null)
      setValue("weeks", jsonData.weeks || undefined)

    // Process workouts
    const processedWorkouts = (jsonData.workouts || []).map((workout: any, workoutIndex: number) => {
      // Generate superset group IDs for exercises in the same superset
      const supersetGroups: Record<string, string> = {}
      let currentSupersetGroupId: string | null = null

      const processedExercises = (workout.exercises || []).map((exercise: any, exerciseIndex: number) => {
        // Handle superset grouping - if technique is superset, create/assign group ID
        // Ensure supersetGroupId is always a string or null
        let supersetGroupId: string | null = exercise.supersetGroupId 
          ? String(exercise.supersetGroupId) 
          : null
        
        if (exercise.technique === "superset") {
          if (!supersetGroupId) {
            // Check if there's a previous exercise in the same superset
            if (currentSupersetGroupId) {
              supersetGroupId = currentSupersetGroupId
            } else {
              supersetGroupId = generateSupersetGroupId()
              currentSupersetGroupId = supersetGroupId
            }
          } else {
            currentSupersetGroupId = supersetGroupId
          }
        } else {
          currentSupersetGroupId = null
        }

        return {
          id: `temp-${Date.now()}-${workoutIndex}-${exerciseIndex}`,
          exerciseId: exercise.exerciseId || null,
          name: exercise.name || "",
          notes: exercise.notes || "",
          youtubeUrl: exercise.youtubeUrl || null,
          sets: exercise.sets || [{ reps: undefined, target: "", tempo: "", rest: "" }],
          order: exercise.order ?? exerciseIndex,
          isWarmup: exercise.isWarmup || false,
          technique: exercise.technique || null,
          supersetGroupId: supersetGroupId,
        }
      })

      return {
        id: `temp-${Date.now()}-${workoutIndex}`,
        name: workout.name || "",
        dayIndex: workout.dayIndex ?? workoutIndex,
        order: workout.order ?? workoutIndex,
        notes: workout.notes || "",
        exercises: processedExercises,
      }
    })

    setWorkouts(processedWorkouts)

    toast({
      title: "JSON Loaded",
      description: `Loaded ${processedWorkouts.length} workout(s) from JSON`,
    })
  }

  const handleJsonUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      let text = await file.text()
      
      // Clean the JSON text - remove markdown code blocks if present
      text = text.trim()
      
      // Remove markdown code block markers if present
      if (text.startsWith("```")) {
        const lines = text.split("\n")
        // Remove first line if it's ```json or ```
        if (lines[0].match(/^```(json)?$/)) {
          lines.shift()
        }
        // Remove last line if it's ```
        if (lines[lines.length - 1].trim() === "```") {
          lines.pop()
        }
        text = lines.join("\n").trim()
      }

      // Try to extract JSON object if there's extra content
      const firstBrace = text.indexOf("{")
      const lastBrace = text.lastIndexOf("}")
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        text = text.substring(firstBrace, lastBrace + 1)
      }

      const jsonData = JSON.parse(text)
      processJsonData(jsonData)

      // Reset file input
      event.target.value = ""
    } catch (error: any) {
      let errorMessage = error.message || "Failed to parse JSON file. Please check the format."
      
      // Provide helpful suggestions based on common errors
      if (errorMessage.includes("Unexpected non-whitespace character")) {
        errorMessage += "\n\nTip: Make sure your JSON file doesn't have extra text after the closing brace."
      } else if (errorMessage.includes("Unexpected token")) {
        errorMessage += "\n\nTip: Check for missing commas, quotes, or brackets in your JSON."
      } else if (errorMessage.includes("Unexpected end")) {
        errorMessage += "\n\nTip: Your JSON appears to be incomplete. Make sure all brackets and braces are closed."
      }

      toast({
        title: "Upload Error",
        description: errorMessage,
        variant: "destructive",
        duration: 6000,
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleJsonPaste = () => {
    if (!jsonPasteText.trim()) {
      toast({
        title: "Empty JSON",
        description: "Please paste JSON content",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)
    try {
      // Clean the JSON text - remove markdown code blocks if present
      let cleanedText = jsonPasteText.trim()
      
      // Remove markdown code block markers if present
      if (cleanedText.startsWith("```")) {
        const lines = cleanedText.split("\n")
        // Remove first line if it's ```json or ```
        if (lines[0].match(/^```(json)?$/)) {
          lines.shift()
        }
        // Remove last line if it's ```
        if (lines[lines.length - 1].trim() === "```") {
          lines.pop()
        }
        cleanedText = lines.join("\n").trim()
      }

      // Try to extract JSON object if there's extra content
      // Look for the first { and last } to extract just the JSON
      const firstBrace = cleanedText.indexOf("{")
      const lastBrace = cleanedText.lastIndexOf("}")
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleanedText = cleanedText.substring(firstBrace, lastBrace + 1)
      }

      const jsonData = JSON.parse(cleanedText)
      processJsonData(jsonData)
      setJsonPasteText("")
      setShowJsonPaste(false)
    } catch (error: any) {
      let errorMessage = error.message || "Failed to parse JSON. Please check the format."
      
      // Provide helpful suggestions based on common errors
      if (errorMessage.includes("Unexpected non-whitespace character")) {
        errorMessage += "\n\nTip: Make sure your JSON doesn't have extra text after the closing brace. Try copying just the JSON object without any additional text."
      } else if (errorMessage.includes("Unexpected token")) {
        errorMessage += "\n\nTip: Check for missing commas, quotes, or brackets in your JSON."
      } else if (errorMessage.includes("Unexpected end")) {
        errorMessage += "\n\nTip: Your JSON appears to be incomplete. Make sure all brackets and braces are closed."
      }

      toast({
        title: "Parse Error",
        description: errorMessage,
        variant: "destructive",
        duration: 6000, // Show longer for detailed error messages
      })
    } finally {
      setIsUploading(false)
    }
  }

  const onSubmit = async (data: any) => {
    setIsSaving(true)
    try {
      const response = await fetch(
        initialProgram ? `/api/admin/programs/${initialProgram.id}` : "/api/admin/programs",
        {
          method: initialProgram ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            workouts,
          }),
        }
      )

      if (response.ok) {
        toast({
          title: "Success",
          description: initialProgram
            ? "Program updated successfully"
            : "Program created successfully",
        })
        router.push("/admin/programs")
        router.refresh()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Failed to save program")
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save program",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Program Details Card */}
      <Card
        className="border-0 shadow-xl rounded-[16px] overflow-hidden"
        style={{ backgroundColor: "#ffffff" }}
      >
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[24px] font-medium leading-[32px]" style={{ color: "#0d0d12" }}>
              Program Details
            </CardTitle>
            {!initialProgram && (
              <div className="flex items-center gap-2">
                {!showJsonPaste ? (
                  <>
                    <div className="relative">
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleJsonUpload}
                        disabled={isUploading}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        id="json-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isUploading}
                        className="flex items-center gap-2 rounded-[10px] border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                        onClick={() => document.getElementById("json-upload")?.click()}
                      >
                        {isUploading ? (
                          <>
                            <Upload className="w-4 h-4 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            Upload File
                          </>
                        )}
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUploading}
                      className="flex items-center gap-2 rounded-[10px] border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                      onClick={() => setShowJsonPaste(true)}
                    >
                      <FileJson className="w-4 h-4" />
                      Paste JSON
                    </Button>
                  </>
                ) : (
                  <div className="flex items-center gap-2 w-full">
                    <Textarea
                      value={jsonPasteText}
                      onChange={(e) => setJsonPasteText(e.target.value)}
                      placeholder="Paste your JSON program here..."
                      className="flex-1 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff] font-mono text-[12px]"
                      rows={4}
                      style={{ fontFamily: "monospace" }}
                    />
                    <div className="flex flex-col gap-2">
                      <Button
                        type="button"
                        disabled={isUploading || !jsonPasteText.trim()}
                        className="rounded-[10px] px-4 py-2 text-[14px] font-medium bg-[#007aff] text-white hover:bg-[#0056b3] transition-colors disabled:opacity-50"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                        onClick={handleJsonPaste}
                      >
                        {isUploading ? "Loading..." : "Load JSON"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isUploading}
                        className="rounded-[10px] px-4 py-2 text-[14px] font-medium border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                        onClick={() => {
                          setShowJsonPaste(false)
                          setJsonPasteText("")
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {!initialProgram && !showJsonPaste && (
            <p className="text-[12px] font-normal mt-2" style={{ color: "#666d80" }}>
              Upload a JSON file or paste JSON code generated by ChatGPT
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="title" className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
              Title *
            </Label>
            <Input
              id="title"
              {...register("title")}
              className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            />
            {errors.title && (
              <p className="text-sm text-red-500 mt-1">{errors.title.message as string}</p>
            )}
          </div>
          <div>
            <Label htmlFor="description" className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
              Description
            </Label>
            <Textarea
              id="description"
              {...register("description")}
              rows={4}
              className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff] resize-y"
              style={{ fontFamily: "Poppins, sans-serif" }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category" className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                Category (optional)
              </Label>
              <Select
                value={watch("category") || "none"}
                onValueChange={(value) => setValue("category", value === "none" ? null : value)}
              >
                <SelectTrigger className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Category</SelectItem>
                  {PROGRAM_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="weeks" className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                Weeks (optional)
              </Label>
              <Input
                id="weeks"
                type="number"
                {...register("weeks", { valueAsNumber: true })}
                className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workouts Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[28px] font-bold leading-[36px]" style={{ color: "#0d0d12" }}>
            Workouts
          </h2>
          <Button
            type="button"
            onClick={addWorkout}
            className="rounded-[10px] px-4 py-2 text-[14px] font-medium bg-[#007aff] text-white hover:bg-[#0056b3] transition-colors"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Workout
          </Button>
        </div>

        <Accordion type="multiple" className="space-y-6">
          {workouts.map((workout, workoutIndex) => (
            <AccordionItem
              key={workout.id || workoutIndex}
              value={`workout-${workoutIndex}`}
              className="border-0"
            >
              <Card
                className="border-0 shadow-md rounded-[16px] overflow-hidden"
                style={{ backgroundColor: "#ffffff" }}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between gap-4">
                    <AccordionTrigger className="flex-1 text-left hover:no-underline py-0 [&>svg]:shrink-0" style={{ fontFamily: "Poppins, sans-serif" }}>
                      <div className="flex items-center gap-3 flex-1">
                        <CardTitle className="text-[20px] font-medium leading-[26px]" style={{ color: "#0d0d12" }}>
                          {workout.name || `Workout ${workoutIndex + 1}`}
                        </CardTitle>
                        {workout.name && workout.exercises.length > 0 && (
                          <span className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                            • {workout.exercises.length} {workout.exercises.length === 1 ? "exercise" : "exercises"}
                          </span>
                        )}
                        {!workout.name && (
                          <span className="text-[14px] font-normal" style={{ color: "#666d80" }}>
                            (Click to expand)
                          </span>
                        )}
                      </div>
                    </AccordionTrigger>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeWorkout(workoutIndex)
                      }}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-[8px] shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <AccordionContent>
                  <CardContent className="space-y-6 pt-0">
              <div>
                <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                  Workout Name *
                </Label>
                <Input
                  value={workout.name}
                  onChange={(e) =>
                    updateWorkout(workoutIndex, { name: e.target.value })
                  }
                  className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                />
              </div>
              <div>
                <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                  Day Index
                </Label>
                <Input
                  type="number"
                  value={workout.dayIndex}
                  onChange={(e) =>
                    updateWorkout(workoutIndex, {
                      dayIndex: parseInt(e.target.value) || 0,
                    })
                  }
                  className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                />
              </div>
              <div>
                <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                  Notes
                </Label>
                <Textarea
                  value={workout.notes || ""}
                  onChange={(e) =>
                    updateWorkout(workoutIndex, { notes: e.target.value })
                  }
                  rows={3}
                  className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff] resize-y"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between pt-4 border-t border-[#e5e7eb]">
                  <Label className="text-[16px] font-medium leading-[22px]" style={{ color: "#0d0d12" }}>
                    Exercises
                  </Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openExerciseSelector(workoutIndex)}
                      className="flex items-center gap-2 rounded-[8px] border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      <Database className="w-4 h-4" />
                      From Library
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addExercise(workoutIndex)}
                      className="rounded-[8px] border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Custom Exercise
                    </Button>
                  </div>
                </div>

                {workout.exercises.map((exercise, exerciseIndex) => (
                  <Card
                    key={exercise.id || exerciseIndex}
                    className="border border-[#e5e7eb] rounded-[12px] overflow-hidden"
                    style={{ backgroundColor: "#f9fafb" }}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          <CardTitle className="text-[16px] font-medium leading-[22px]" style={{ color: "#0d0d12" }}>
                            Exercise {exerciseIndex + 1}
                          </CardTitle>
                          {exercise.isWarmup && (
                            <span
                              className="inline-block px-2 py-1 rounded-[6px] text-[12px] font-medium"
                              style={{ backgroundColor: "#ff950010", color: "#ff9500" }}
                            >
                              Warm-up
                            </span>
                          )}
                          {exercise.technique && exercise.technique !== "none" && (
                            <span
                              className="inline-block px-2 py-1 rounded-[6px] text-[12px] font-medium"
                              style={{ backgroundColor: "#007aff10", color: "#007aff" }}
                            >
                              {exercise.technique.charAt(0).toUpperCase() + exercise.technique.slice(1).replace("-", " ")}
                            </span>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExercise(workoutIndex, exerciseIndex)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-[8px]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                          Exercise Name *
                        </Label>
                        <Input
                          value={exercise.name}
                          onChange={(e) =>
                            updateExercise(workoutIndex, exerciseIndex, {
                              name: e.target.value,
                            })
                          }
                          className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                          style={{ fontFamily: "Poppins, sans-serif" }}
                        />
                      </div>

                      {/* Warmup/Activation Checkbox */}
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`warmup-${workoutIndex}-${exerciseIndex}`}
                          checked={exercise.isWarmup || false}
                          onCheckedChange={(checked) =>
                            updateExercise(workoutIndex, exerciseIndex, {
                              isWarmup: checked === true,
                            })
                          }
                        />
                        <Label
                          htmlFor={`warmup-${workoutIndex}-${exerciseIndex}`}
                          className="text-[14px] font-medium leading-[20px] cursor-pointer"
                          style={{ color: "#0d0d12" }}
                        >
                          Warm-up / Activation
                        </Label>
                      </div>

                      {/* Technique Selection */}
                      <div>
                        <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                          Technique (optional)
                        </Label>
                        <Select
                          value={exercise.technique || "none"}
                          onValueChange={(value) =>
                            handleTechniqueChange(workoutIndex, exerciseIndex, value === "none" ? null : value)
                          }
                        >
                          <SelectTrigger className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]">
                            <SelectValue placeholder="Select technique" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="superset">Superset</SelectItem>
                            <SelectItem value="drop-set">Drop Set</SelectItem>
                            <SelectItem value="rest-pause">Rest-Pause</SelectItem>
                            <SelectItem value="cluster-set">Cluster Set</SelectItem>
                            <SelectItem value="giant-set">Giant Set</SelectItem>
                            <SelectItem value="circuit">Circuit</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Superset Grouping UI */}
                      {exercise.technique === "superset" && (
                        <div className="p-4 rounded-[10px] border-2 border-[#007aff] bg-[#007aff05]">
                          <div className="flex items-center justify-between mb-3">
                            <Label className="text-[14px] font-semibold leading-[20px]" style={{ color: "#007aff" }}>
                              Superset Group
                            </Label>
                            {exercise.supersetGroupId && (
                              <span className="text-[12px] font-normal px-2 py-1 rounded-[6px] bg-[#007aff10] text-[#007aff]">
                                Group: {String(exercise.supersetGroupId).substring(0, 8)}...
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            <p className="text-[12px] font-normal mb-2" style={{ color: "#666d80" }}>
                              Exercises in this superset:
                            </p>
                            {exercise.supersetGroupId && (
                              <div className="space-y-2">
                                {getSupersetGroup(workoutIndex, exercise.supersetGroupId).map((groupExercise: any, idx: number) => (
                                  <div
                                    key={groupExercise.id || idx}
                                    className="flex items-center gap-2 p-2 rounded-[8px] bg-white border border-[#e5e7eb]"
                                  >
                                    <Link2 className="w-4 h-4 text-[#007aff]" />
                                    <span className="text-[14px] font-normal flex-1" style={{ color: "#0d0d12" }}>
                                      {groupExercise.name || `Exercise ${idx + 1}`}
                                    </span>
                                    {groupExercise.id === exercise.id && (
                                      <span className="text-[12px] font-medium px-2 py-1 rounded-[6px] bg-[#007aff] text-white">
                                        Current
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="flex gap-2 mt-3">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // Find other exercises with superset technique but no group
                                  const workout = workouts[workoutIndex]
                                  const ungroupedSuperset = workout.exercises.find(
                                    (ex: any, idx: number) =>
                                      idx !== exerciseIndex &&
                                      ex.technique === "superset" &&
                                      ex.supersetGroupId &&
                                      ex.supersetGroupId !== exercise.supersetGroupId
                                  )
                                  if (ungroupedSuperset && ungroupedSuperset.supersetGroupId) {
                                    linkToSupersetGroup(workoutIndex, exerciseIndex, ungroupedSuperset.supersetGroupId)
                                    toast({
                                      title: "Linked to Superset",
                                      description: `Exercise linked to existing superset group`,
                                    })
                                  } else {
                                    toast({
                                      title: "No Superset Found",
                                      description: `No other superset exercises found. Create a new group by selecting "Superset" on another exercise.`,
                                      variant: "destructive",
                                    })
                                  }
                                }}
                                className="flex items-center gap-2 rounded-[8px] border-[#007aff] text-[#007aff] hover:bg-[#007aff10]"
                                style={{ fontFamily: "Poppins, sans-serif" }}
                              >
                                <Link2 className="w-4 h-4" />
                                Link to Existing Superset
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      <div>
                        <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                          Notes
                        </Label>
                        <Input
                          value={exercise.notes || ""}
                          onChange={(e) =>
                            updateExercise(workoutIndex, exerciseIndex, {
                              notes: e.target.value,
                            })
                          }
                          className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                          style={{ fontFamily: "Poppins, sans-serif" }}
                        />
                      </div>
                      <div>
                        <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                          YouTube URL (for demonstration)
                        </Label>
                        <Input
                          placeholder="https://www.youtube.com/watch?v=... or video ID"
                          value={exercise.youtubeUrl || ""}
                          onChange={(e) => {
                            const url = e.target.value.trim() || null
                            // Extract and store video ID
                            const videoId = url ? extractYouTubeVideoId(url) : null
                            updateExercise(workoutIndex, exerciseIndex, {
                              youtubeUrl: videoId || url,
                            })
                          }}
                          className="mt-2 rounded-[10px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                          style={{ fontFamily: "Poppins, sans-serif" }}
                        />
                        {exercise.youtubeUrl && getYouTubeEmbedUrl(exercise.youtubeUrl) && (
                          <div className="mt-3">
                            <div className="relative aspect-video w-full max-w-md rounded-[12px] overflow-hidden border border-[#e5e7eb]">
                              <iframe
                                src={getYouTubeEmbedUrl(exercise.youtubeUrl) || undefined}
                                title={`${exercise.name} demonstration`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="absolute inset-0 w-full h-full"
                              />
                            </div>
                            <p className="mt-2 text-[12px] font-normal" style={{ color: "#666d80" }}>
                              Video preview - clients will see this during workouts
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 pt-4 border-t border-[#e5e7eb]">
                        <div className="flex items-center justify-between">
                          <Label className="text-[14px] font-medium leading-[20px]" style={{ color: "#0d0d12" }}>
                            Sets
                          </Label>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addSet(workoutIndex, exerciseIndex)}
                            className="rounded-[8px] border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
                            style={{ fontFamily: "Poppins, sans-serif" }}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Set
                          </Button>
                        </div>

                        {Array.isArray(exercise.sets) && exercise.sets.map((set: any, setIndex: number) => (
                          <div
                            key={setIndex}
                            className="flex gap-2 rounded-[10px] border border-[#e5e7eb] bg-white p-3"
                          >
                            <Input
                              type="text"
                              inputMode="numeric"
                              placeholder="Reps"
                              value={set.reps || ""}
                              onChange={(e) =>
                                updateSet(workoutIndex, exerciseIndex, setIndex, {
                                  reps: e.target.value ? parseInt(e.target.value) || undefined : undefined,
                                })
                              }
                              className="w-20 rounded-[8px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                              style={{ fontFamily: "Poppins, sans-serif" }}
                            />
                            <Input
                              placeholder="Target"
                              value={set.target || ""}
                              onChange={(e) =>
                                updateSet(workoutIndex, exerciseIndex, setIndex, {
                                  target: e.target.value,
                                })
                              }
                              className="flex-1 rounded-[8px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                              style={{ fontFamily: "Poppins, sans-serif" }}
                            />
                            <Input
                              placeholder="Tempo"
                              value={set.tempo || ""}
                              onChange={(e) =>
                                updateSet(workoutIndex, exerciseIndex, setIndex, {
                                  tempo: e.target.value,
                                })
                              }
                              className="w-24 rounded-[8px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                              style={{ fontFamily: "Poppins, sans-serif" }}
                            />
                            <Input
                              placeholder="Rest"
                              value={set.rest || ""}
                              onChange={(e) =>
                                updateSet(workoutIndex, exerciseIndex, setIndex, {
                                  rest: e.target.value,
                                })
                              }
                              className="w-24 rounded-[8px] border-[#e5e7eb] focus:border-[#007aff] focus:ring-[#007aff]"
                              style={{ fontFamily: "Poppins, sans-serif" }}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeSet(workoutIndex, exerciseIndex, setIndex)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-[8px]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
                  </CardContent>
                </AccordionContent>
              </Card>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-6 border-t border-[#e5e7eb]">
        <Button
          type="submit"
          disabled={isSaving}
          className="rounded-[10px] px-6 py-2 text-[14px] font-medium bg-[#007aff] text-white hover:bg-[#0056b3] transition-colors disabled:opacity-50"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {isSaving ? "Saving..." : initialProgram ? "Update Program" : "Create Program"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/programs")}
          className="rounded-[10px] px-6 py-2 text-[14px] font-medium border-[#e5e7eb] hover:bg-[#f9fafb] text-[#0d0d12]"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Cancel
        </Button>
      </div>
    </form>

    {/* Exercise Selector Dialog */}
    <ExerciseSelector
      open={showExerciseSelector}
      onOpenChange={setShowExerciseSelector}
      onSelect={handleExerciseSelect}
    />
    </>
  )
}

