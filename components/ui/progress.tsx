import * as React from "react"
import { cn } from "@/lib/utils"

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number // 0-100
  variant?: "default" | "success" | "energy"
  showLabel?: boolean
  size?: "sm" | "md" | "lg"
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, variant = "default", showLabel = false, size = "md", ...props }, ref) => {
    const clampedValue = Math.min(100, Math.max(0, value))
    
    const heightClasses = {
      sm: "h-1",
      md: "h-2",
      lg: "h-3",
    }

    const gradientClasses = {
      default: "bg-gradient-primary",
      success: "bg-gradient-success",
      energy: "bg-gradient-energy",
    }

    return (
      <div ref={ref} className={cn("relative w-full overflow-hidden rounded-full bg-gray-200", heightClasses[size], className)} {...props}>
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            gradientClasses[variant]
          )}
          style={{ width: `${clampedValue}%` }}
        />
        {showLabel && (
          <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-700">
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
    )
  }
)
Progress.displayName = "Progress"

interface CircularProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number // 0-100
  size?: number
  strokeWidth?: number
  variant?: "default" | "success" | "energy"
  showLabel?: boolean
  label?: string
}

const CircularProgress = React.forwardRef<HTMLDivElement, CircularProgressProps>(
  ({ className, value, size = 120, strokeWidth = 8, variant = "default", showLabel = true, label, ...props }, ref) => {
    const clampedValue = Math.min(100, Math.max(0, value))
    const radius = (size - strokeWidth) / 2
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (clampedValue / 100) * circumference

    const gradientIds = {
      default: "gradient-primary",
      success: "gradient-success",
      energy: "gradient-energy",
    }

    const gradientColors = {
      default: { start: "#8b5cf6", end: "#ec4899" },
      success: { start: "#10b981", end: "#059669" },
      energy: { start: "#f59e0b", end: "#ef4444" },
    }

    return (
      <div
        ref={ref}
        className={cn("relative inline-flex items-center justify-center", className)}
        style={{ width: size, height: size }}
        {...props}
      >
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          <defs>
            <linearGradient id={gradientIds[variant]} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={gradientColors[variant].start} />
              <stop offset="100%" stopColor={gradientColors[variant].end} />
            </linearGradient>
          </defs>
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-gray-200"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={`url(#${gradientIds[variant]})`}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        {showLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-gradient-primary">
              {Math.round(clampedValue)}%
            </span>
            {label && (
              <span className="text-xs text-gray-500 mt-1">{label}</span>
            )}
          </div>
        )}
      </div>
    )
  }
)
CircularProgress.displayName = "CircularProgress"

export { Progress, CircularProgress }


