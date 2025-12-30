"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Pause, Square } from "lucide-react"
import { cn } from "@/lib/utils"

interface WorkoutTimerProps {
  exerciseName?: string
  exerciseImage?: string
  className?: string
}

export function WorkoutTimer({ exerciseName, exerciseImage, className }: WorkoutTimerProps) {
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1)
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning])

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleReset = () => {
    setIsRunning(false)
    setSeconds(0)
  }

  return (
    <Card
      className={cn(
        "relative overflow-hidden min-h-[400px] bg-gradient-hero text-white",
        className
      )}
    >
      {/* Background Image Overlay */}
      {exerciseImage && (
        <>
          <div className="absolute inset-0">
            <img
              src={exerciseImage}
              alt={exerciseName}
              className="w-full h-full object-cover opacity-30"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        </>
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[400px] p-8">
        {/* Timer Display */}
        <div className="mb-8">
          <div className="text-6xl md:text-7xl font-mono font-bold mb-4 text-center">
            {formatTime(seconds)}
          </div>
          {exerciseName && (
            <h2 className="text-2xl md:text-3xl font-semibold text-center">
              {exerciseName}
            </h2>
          )}
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          {!isRunning ? (
            <Button
              onClick={handleStart}
              size="lg"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <Play className="mr-2 h-5 w-5" />
              Start
            </Button>
          ) : (
            <Button
              onClick={handlePause}
              size="lg"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <Pause className="mr-2 h-5 w-5" />
              Pause
            </Button>
          )}
          <Button
            onClick={handleReset}
            size="lg"
            variant="outline"
            className="bg-white/10 hover:bg-white/20 text-white border-white/30"
          >
            <Square className="mr-2 h-5 w-5" />
            Reset
          </Button>
        </div>
      </div>
    </Card>
  )
}


