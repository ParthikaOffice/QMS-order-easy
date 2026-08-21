import { currentUser } from "@/action/currentUser";
import { db } from "@/lib/db/db";
import { reviews } from "@/lib/db/schema";
import { reviewSchema } from "@/zodSchema/reviewSchema";
import { zValidator } from "@hono/zod-validator";
import { and, eq, sql } from "drizzle-orm";
import { Hono } from "hono";

export const reviewRoutes = new Hono()
  // 🔹 Add a new review
  .post("/", zValidator("json", reviewSchema), async (c) => {
    try {
      const { outletId, rating, comment } = c.req.valid("json");
      const user = await currentUser();

      if (!user || !user.id) {
        return c.json({ message: "Unauthorized" }, 401);
      }
      // Validate request body
      if (!outletId || !rating || rating < 1 || rating > 5) {
        return c.json({ error: "Invalid review data" }, 400);
      }

      // In a real app, get user ID from session
      const userId = user.id;
      const [ratings] = await db
        .select()
        .from(reviews)
        .where(
          and(eq(reviews.userId, user.id), eq(reviews.outletId, outletId ?? ""))
        );

      if (ratings) {
        await db
          .delete(reviews)
          .where(
            and(
              eq(reviews.userId, user.id),
              eq(reviews.outletId, outletId ?? "")
            )
          );
      }

      const review = await db
        .insert(reviews)
        .values({
          outletId,
          rating,
          comment: comment || "", // Ensure comment is always a string
          userId,
        })
        .returning();

      return c.json({ success: true, review });
    } catch (error) {
      console.error("Error adding review:", error);
      return c.json({ message: `Failed to add review: ${error}` }, 500);
    }
  })

  // 🔹 Get reviews or ratings
  .get("/", async (c) => {
    try {


      const ratings = await db
        .select({
          outletId: reviews.outletId,
          rating: sql<number>`CAST(AVG(${reviews.rating}) AS DECIMAL(10,2))`,
          count: sql<number>`COUNT(${reviews.id})`,
        })
        .from(reviews)
        .groupBy(reviews.outletId)
        .execute();

      return c.json(ratings);
    } catch (error) {
      console.log("Error getting ratings:", error);
      return c.json({ error: "Failed to get ratings" }, 500);
    }
  })
  .get("/currrentuser/:outletId", async (c) => {
    try {
      const outletId = c.req.param("outletId");
      const user = await currentUser();
      if (!user || !user.id) {
        return c.json({review : null}, 401);
      }

      const [ratings] = await db
        .select({review : reviews.rating})
        .from(reviews)
        .where(
          and(eq(reviews.userId, user.id), eq(reviews.outletId, outletId ?? ""))
        );
        if(ratings){
          return c.json(ratings);
        }
        return c.json({review : null}, 201);
    } catch (error) {
      console.error("Error getting ratings:", error);
      return c.json({review : null}, 500);
    }
  });
