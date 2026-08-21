import { currentUser } from "@/action/currentUser";
import { db } from "@/lib/db/db";
import { franchise, franchiseHistory } from "@/lib/db/schema";
import { zValidator } from "@hono/zod-validator";
import { franchiseSchema } from "@/zodSchema/franchiseSchema.";
import { and, eq, lt } from "drizzle-orm";
import { Hono } from "hono";
import { normalizePhoneNumber } from "@/lib/utils/numberUtils";

export const franchiseRoutes = new Hono()
  .post("/", zValidator("json", franchiseSchema), async (c) => {
    const { name, expireAt, phoneNumber } = c.req.valid("json");
    const user = await currentUser();
    const days = parseInt(expireAt, 10);
    const expire_At = new Date(new Date().setDate(new Date().getDate() + days));
    const normalizedPhone = normalizePhoneNumber(phoneNumber, "IN");
    if (!normalizedPhone) {
      return c.json({ message: "Invalid phone number" }, 400);
    }

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    const existingfranchise = await db
      .select()
      .from(franchise) // Use correct table name
      .where(eq(franchise.name, name));

    if (existingfranchise.length > 0) {
      return c.json({ message: "Franchises already exists" }, 200);
    }

    try {
      // Insert new franchise, ensuring `image` is a string
      const newfranchise = await db
        .insert(franchise)
        .values({
          name,
          phoneNumber: normalizedPhone,
          expireAt: expire_At,
        })
        .returning();

      return c.json({
        message: "franchise created successfully",
        brand: newfranchise,
      });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to create franchise" }, 500);
    }
  })
  .get("/", async (c) => {
    try {
      const brand = await db.select().from(franchise);
      return c.json(brand);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch franchises" }, 500);
    }
  })
  .get("/cheackexpiry/:franchiseId", async (c) => {
    try {
      const franchiseId = c.req.param("franchiseId");

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const [isExpired] = await db
        .select({ id: franchise.id })
        .from(franchise)
        .where(
          and(
            lt(franchise.expireAt, today),
            eq(franchise.id, franchiseId)
          )
        );
        if (isExpired) {
        console.log("result")
        return c.json({boolean : true}, 201);
      }
      return c.json({boolean : false}, 201);
    } catch (error){
      console.log("Error in /checkexpiry:",error)
      return c.json({boolean : false}, 201);
    }
  })
  .delete("/:franchiseId", async (c) => {
    const franchiseId = c.req.param("franchiseId");

    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    try {
      const [deleteResult] = await db
        .delete(franchise)
        .where(eq(franchise.id, franchiseId))
        .returning();

      if (!deleteResult) return c.json({ message: "franchise not found" });

      return c.json({ message: "franchise deleted successfully" });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to delete franchise" }, 500);
    }
  })
  .put("/:franchiseId", zValidator("json", franchiseSchema), async (c) => {
    const franchiseId = c.req.param("franchiseId");
    const user = await currentUser();
    const { name, expireAt, phoneNumber } = c.req.valid("json");
    const days = parseInt(expireAt, 10);
    const expire_At = new Date(new Date().setDate(new Date().getDate() + days));
    const normalizedPhone = normalizePhoneNumber(phoneNumber, "IN");
    if (!normalizedPhone) {
      return c.json({ message: "Invalid phone number" }, 400);
    }

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    try {
      // Check if the menu franchise exists
      const [existingfranchise] = await db
        .select()
        .from(franchise)
        .where(eq(franchise.id, franchiseId));

      if (!existingfranchise) {
        return c.json({ message: "franchise not found" }, 200);
      }

      

      if (
        existingfranchise.name === name &&
        existingfranchise.expireAt === expire_At &&
        existingfranchise.phoneNumber === phoneNumber
      ) {
        return c.json({ message: "No changes Found" }, 200);
      }
      // Perform the update
      const updateResult = await db
        .update(franchise)
        .set({
          name,
          expireAt: expire_At,
          phoneNumber: normalizedPhone,
        })
        .where(eq(franchise.id, franchiseId))
        .returning();

        if(existingfranchise.expireAt?.toISOString() !== expire_At?.toISOString()){
          try{
            await db
            .insert(franchiseHistory)
          .values({
            name: existingfranchise.name,
            franchiseId: existingfranchise.id,
            lastAllortedAt: new Date(),
          })
          }catch (error){
            console.error(error);
            return c.json({ message: "Failed to insert into history" }, 500);
          }
        }

      return c.json({
        message: "franchise updated successfully",
        data: updateResult,
      });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to update franchise" }, 500);
    }
  })
  .get("/name/:franchiseId", async (c) => {
    try {
      const franchiseId = c.req.param("franchiseId");
      const [brandName] = await db
        .select({ name: franchise.name })
        .from(franchise)
        .where(eq(franchise.id, franchiseId));

      return c.json(brandName);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch franchises" }, 200);
    }
  })  
  .get("/history/:franchiseId", async (c) => {
    try {
      const franchiseId = c.req.param("franchiseId");

      const history = await db
        .select()
        .from(franchiseHistory)
        .where(eq(franchiseHistory.franchiseId, franchiseId))
      return c.json(history);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch History" }, 200);  
    }
  });
