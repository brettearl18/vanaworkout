"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { checkInSchema, type CheckInInput } from "@/lib/validations/checkin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import type { CheckIn } from "@prisma/client"

interface CheckInFormProps {
  initialCheckIn?: CheckIn
}

export function CheckInForm({ initialCheckIn }: CheckInFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkInSchema),
    defaultValues: {
      weight: initialCheckIn?.weight?.toString() || "",
      steps: initialCheckIn?.steps?.toString() || "",
      notes: initialCheckIn?.notes || "",
    },
  })

  const onSubmit = async (data: any) => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weight: data.weight && data.weight !== "" ? parseFloat(data.weight) : null,
          steps: data.steps && data.steps !== "" ? parseInt(data.steps) : null,
          notes: data.notes || null,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: initialCheckIn
            ? "Check-in updated successfully"
            : "Check-in saved successfully",
        })
        router.refresh()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Failed to save check-in")
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save check-in",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="weight">Weight (kg)</Label>
        <Input
          id="weight"
          type="text"
          inputMode="decimal"
          variant="modern"
          placeholder="e.g., 75.5"
          {...register("weight")}
        />
        {errors.weight && (
          <p className="text-sm text-destructive">{errors.weight.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="steps">Steps</Label>
        <Input
          id="steps"
          type="text"
          inputMode="numeric"
          variant="modern"
          placeholder="e.g., 10000"
          {...register("steps")}
        />
        {errors.steps && (
          <p className="text-sm text-destructive">{errors.steps.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          placeholder="How are you feeling? Any observations?"
          rows={4}
          {...register("notes")}
        />
        {errors.notes && (
          <p className="text-sm text-destructive">{errors.notes.message}</p>
        )}
      </div>

      <Button type="submit" variant="gradient" disabled={isSaving} className="w-full">
        {isSaving
          ? "Saving..."
          : initialCheckIn
            ? "Update Check-In"
            : "Save Check-In"}
      </Button>
    </form>
  )
}

