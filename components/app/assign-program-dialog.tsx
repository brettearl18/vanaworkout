"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { Plus, AlertTriangle } from "lucide-react"
import type { Program, ProgramAssignment } from "@prisma/client"

interface AssignmentWithProgram extends ProgramAssignment {
  program: Program
}

export function AssignProgramDialog({
  clientId,
  programs,
  existingAssignments = [],
}: {
  clientId: string
  programs: Program[]
  existingAssignments?: AssignmentWithProgram[]
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [selectedProgramId, setSelectedProgramId] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)

  // Filter active assignments
  const activeAssignments = existingAssignments.filter(
    (a) => a.status === "ACTIVE"
  )

  const handleAssignClick = () => {
    if (!selectedProgramId) {
      toast({
        title: "Error",
        description: "Please select a program",
        variant: "destructive",
      })
      return
    }

    // Check if the selected program is already assigned
    const isAlreadyAssigned = activeAssignments.some(
      (a) => a.programId === selectedProgramId
    )

    if (isAlreadyAssigned) {
      toast({
        title: "Already Assigned",
        description: "This program is already assigned to this client. It will be reactivated.",
      })
      handleAssign(false)
      return
    }

    // Check if there are other active assignments (different programs)
    const otherActiveAssignments = activeAssignments.filter(
      (a) => a.programId !== selectedProgramId
    )

    if (otherActiveAssignments.length > 0) {
      setShowConfirmDialog(true)
    } else {
      handleAssign(false)
    }
  }

  const handleAssign = async (removeExisting: boolean = false) => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/assign-program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId: selectedProgramId,
          clientId,
          removeExistingAssignments: removeExisting,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to assign program")
      }

      const result = await response.json()
      
      toast({
        title: "Success",
        description: `Program assigned successfully! ${result.sessionsCreated || 0} workout sessions created.`,
      })
      
      // Reset form and close dialogs
      setSelectedProgramId("")
      setOpen(false)
      setShowConfirmDialog(false)
      router.refresh()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to assign program",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="flex items-center gap-2"
          style={{ backgroundColor: "#1f1f1f", color: "#ffffff" }}
        >
          <Plus className="w-4 h-4" />
          Assign Program
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md" style={{ fontFamily: "Poppins, sans-serif" }}>
        <DialogHeader>
          <DialogTitle className="text-[20px] font-semibold" style={{ color: "#0d0d12" }}>
            Assign Program to Client
          </DialogTitle>
          <DialogDescription className="text-[14px]" style={{ color: "#666d80" }}>
            Select a program to assign. Workout sessions will be automatically created.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <label
              className="text-[14px] font-medium mb-2 block"
              style={{ color: "#0d0d12" }}
            >
              Select Program
            </label>
            <Select
              value={selectedProgramId || undefined}
              onValueChange={setSelectedProgramId}
            >
              <SelectTrigger
                className="w-full"
                style={{ borderColor: "#e5e7eb", borderRadius: "8px" }}
              >
                <SelectValue placeholder="Choose a program..." />
              </SelectTrigger>
              <SelectContent>
                {programs.length === 0 ? (
                  <SelectItem value="no-programs" disabled>
                    No programs available
                  </SelectItem>
                ) : (
                  programs.map((program) => (
                    <SelectItem key={program.id} value={program.id}>
                      {program.title}
                      {program.weeks && ` (${program.weeks} weeks)`}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {programs.length === 0 && (
              <p className="text-[12px] mt-2" style={{ color: "#666d80" }}>
                Create a program first in the Programs section.
              </p>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setOpen(false)
              setSelectedProgramId("")
            }}
            disabled={isLoading}
            style={{ borderColor: "#e5e7eb" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssignClick}
            disabled={isLoading || !selectedProgramId || programs.length === 0}
            style={{
              backgroundColor: isLoading ? "#a4a2a2" : "#1f1f1f",
              color: "#ffffff",
            }}
          >
            {isLoading ? "Assigning..." : "Assign Program"}
          </Button>
        </div>
      </DialogContent>

      {/* Confirmation Dialog for Removing Existing Assignments */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent style={{ fontFamily: "Poppins, sans-serif" }}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[18px] font-semibold flex items-center gap-2" style={{ color: "#0d0d12" }}>
              <AlertTriangle className="w-5 h-5" style={{ color: "#ff9900" }} />
              Remove Existing Program Assignments?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[14px] mt-2" style={{ color: "#666d80" }}>
              This client currently has {activeAssignments.filter(a => a.programId !== selectedProgramId).length} active program assignment{activeAssignments.filter(a => a.programId !== selectedProgramId).length !== 1 ? 's' : ''} that will be deactivated:
            </AlertDialogDescription>
            <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">
              {activeAssignments
                .filter((a) => a.programId !== selectedProgramId)
                .map((assignment) => (
                  <div
                    key={assignment.id}
                    className="p-3 rounded-[8px] border"
                    style={{ backgroundColor: "#f9fafb", borderColor: "#e5e7eb" }}
                  >
                    <p className="text-[14px] font-medium" style={{ color: "#0d0d12" }}>
                      {assignment.program.title}
                    </p>
                    <p className="text-[12px] mt-1" style={{ color: "#666d80" }}>
                      Status: {assignment.status}
                    </p>
                  </div>
                ))}
            </div>
            <AlertDialogDescription className="text-[14px] mt-4" style={{ color: "#666d80" }}>
              Would you like to remove these existing assignments before assigning the new program? 
              This will deactivate the current programs and their associated workout sessions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6">
            <AlertDialogCancel
              onClick={() => {
                setShowConfirmDialog(false)
                setSelectedProgramId("")
              }}
              style={{ borderColor: "#e5e7eb" }}
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="outline"
              onClick={() => {
                setShowConfirmDialog(false)
                handleAssign(false) // Assign without removing existing
              }}
              disabled={isLoading}
              style={{ borderColor: "#e5e7eb" }}
            >
              Keep Existing & Assign
            </Button>
            <AlertDialogAction
              onClick={() => handleAssign(true)}
              disabled={isLoading}
              style={{
                backgroundColor: isLoading ? "#a4a2a2" : "#ef5c5c",
                color: "#ffffff",
              }}
            >
              {isLoading ? "Removing..." : "Remove & Assign New"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  )
}


