"use client"

import { useState } from "react"
import { format, startOfWeek, addDays, isSameDay, isToday } from "date-fns"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

interface CalendarDay {
  date: Date
  label: string
  number: string
  isToday: boolean
  isSelected: boolean
  hasWorkout?: boolean
  isCompleted?: boolean
}

interface CalendarProps {
  selectedDate?: Date
  onDateSelect?: (date: Date) => void
  workoutDates?: Date[]
  completedDates?: Date[]
  className?: string
}

export function Calendar({
  selectedDate = new Date(),
  onDateSelect,
  workoutDates = [],
  completedDates = [],
  className,
}: CalendarProps) {
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(selectedDate, { weekStartsOn: 1 }))

  const weekDays: CalendarDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(currentWeek, i)
    const dayDate = date
    const hasWorkout = workoutDates.some((wd) => isSameDay(wd, dayDate))
    const isCompleted = completedDates.some((cd) => isSameDay(cd, dayDate))

    return {
      date: dayDate,
      label: format(date, "EEE"),
      number: format(date, "d"),
      isToday: isToday(date),
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
      hasWorkout,
      isCompleted,
    }
  })

  const handlePrevWeek = () => {
    setCurrentWeek(addDays(currentWeek, -7))
  }

  const handleNextWeek = () => {
    setCurrentWeek(addDays(currentWeek, 7))
  }

  return (
    <Card variant="elevated" className={cn("p-4", className)}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrevWeek}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Previous week"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <h3 className="font-semibold text-h4">
          {format(currentWeek, "MMM d")} - {format(addDays(currentWeek, 6), "MMM d, yyyy")}
        </h3>
        <button
          onClick={handleNextWeek}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Next week"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {weekDays.map((day, index) => (
          <button
            key={index}
            onClick={() => onDateSelect?.(day.date)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[60px] p-3 rounded-xl border-2 transition-all",
              "hover:scale-105 active:scale-95",
              day.isSelected
                ? "bg-gradient-primary border-primary-500 text-white shadow-purple"
                : day.isToday
                ? "border-primary-300 bg-primary-50 text-primary-700"
                : "border-gray-200 bg-white text-gray-700 hover:border-primary-200",
              day.hasWorkout && !day.isSelected && "border-primary-200 bg-primary-50"
            )}
          >
            <span className="text-xs font-medium uppercase opacity-70 mb-1">
              {day.label}
            </span>
            <span className="text-lg font-bold">{day.number}</span>
            {day.isCompleted && (
              <span className="mt-1 w-2 h-2 rounded-full bg-green-500" />
            )}
            {day.hasWorkout && !day.isCompleted && (
              <span className="mt-1 w-2 h-2 rounded-full bg-primary-500" />
            )}
          </button>
        ))}
      </div>
    </Card>
  )
}


