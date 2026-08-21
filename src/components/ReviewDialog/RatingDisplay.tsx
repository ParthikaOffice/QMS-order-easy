"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface RatingDisplayProps {
  rating: number
  size?: "sm" | "md" | "lg"
  count?: number
  showCount?: boolean
  className?: string
}

export function RatingDisplay({ rating, size = "md", count = 0, showCount = true, className }: RatingDisplayProps) {
  // Round to nearest half
  const roundedRating = Math.round(rating * 2) / 2

  // Size classes
  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }

  // Text size classes
  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            sizeClasses[size],
            star <= roundedRating
              ? "fill-primary text-primary"
              : star - 0.5 === roundedRating
                ? "fill-primary/50 text-primary"
                : "fill-muted text-muted-foreground",
          )}
        />
      ))}
      {showCount && count > 0 && (
        <span className={cn("text-muted-foreground ml-1", textSizeClasses[size])}>({count})</span>
      )}
    </div>
  )
}

