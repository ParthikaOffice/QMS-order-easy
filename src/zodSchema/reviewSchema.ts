import { z } from "zod";

export const reviewSchema = z.object({
  outletId: z.string(),
  rating: z.number(),
  comment: z.string(),
});