"use client"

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
// import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useGetUserAlreadyReviewed } from "@/feature/rewiew/hooks/useGetUserAlreadyReviewed"
import { Rating } from "@smastrom/react-rating"
import "@smastrom/react-rating/style.css"
import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface ReviewDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: { outletId: string; rating: number; comment: string }) => Promise<void>
  outletId: string
}

export function ReviewDialog({ open, onClose, onSubmit, outletId }: ReviewDialogProps) {
  const [rating, setRating] = useState<number>(0)
  const [comment, setComment] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const result = useGetUserAlreadyReviewed(outletId);
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchReviewStatus = async () => {
      try {
          const resolvedResult = await result;
          if (resolvedResult.review !== null) {
            setRating(resolvedResult.review); 
          }
      } catch (error) {
        console.error("Error fetching review status:", error);
      }
    };
    fetchReviewStatus();
  }, [result]);

  const handleSubmit = async () => {
    const resolvedResult = await result;
          if (resolvedResult.review !== null) {
            setRating(resolvedResult.review);
            toast.error("You have already reviewed this outlet"); 
            return
          }
    if (rating === 0) {
      setError("Please select a rating")
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      await onSubmit({
        outletId,
        rating,
        comment,
      })
      queryClient.invalidateQueries({ queryKey: ["ratings"] });
      // Reset form state after successful submission
      setRating(0)
      setComment("")
      onClose()
    } catch (err) {
      setError("Failed to submit review. Please try again.")
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave a Review</AlertDialogTitle>
          <AlertDialogDescription>Share your experience to help others find the best spots.</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="rating" className="text-right">
              Rating
            </Label>
            <Rating value={rating} onChange={setRating} />
          </div>
          {error && <p className="text-red-500">{error}</p>}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting} onClick={()=>{setRating(0)}}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={isSubmitting} onClick={handleSubmit}>
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

