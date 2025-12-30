import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "modern"
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant = "default", ...props }, ref) => {
    const variantClasses = {
      default: "border-input bg-background",
      modern: "border-2 border-gray-200 bg-white rounded-xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10",
    }

    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none transition-all disabled:cursor-not-allowed disabled:opacity-50",
          variantClasses[variant],
          variant === "default" && "rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }

