import { currentUser } from "@/action/currentUser";
import { db } from "@/lib/db/db";
import { outletMenu, outlets } from "@/lib/db/schema";
import { deleteFromCloudinary } from "@/lib/utils/cloudinaryServer";
import { outletSchema } from "@/zodSchema/outletSchema";
import { zValidator } from "@hono/zod-validator";
import { and, eq, like, sql } from "drizzle-orm"; // Import the `like` function if not already imported
import { Hono } from "hono";

export const outletRoutes = new Hono()
  .post("/", zValidator("json", outletSchema), async (c) => {
    const {
      name,
      image,
      description,
      phoneNumber,
      openingTime,
      closingTime,
      franchiseId,
    } = c.req.valid("json");
    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    if (typeof image !== "string") {
      return c.json({ message: "Image is not in url form" }, 400);
    }

    // if (user.role !== "ADMIN") {
    //   return c.json({ message: "Forbidden" }, 403);
    // }

    // Check if outlet already exists
    const existingOutlet = await db
      .select()
      .from(outlets) // Use correct table name
      .where(and(eq(outlets.name, name), eq(outlets.franchiseId, franchiseId)));

    if (existingOutlet.length > 0) {
      return c.json({ message: "Outlet already exists" }, 200);
    }

    try {
      // Insert new outlet, ensuring `image` is a string
      const newOutlet = await db
        .insert(outlets)
        .values({
          franchiseId,
          name,
          description,
          image,
          phoneNumber,
          userId: user.id,
          openingTime,
          closingTime,
        })
        .returning();

      return c.json({
        message: "Outlet created successfully",
        outlet: newOutlet,
      });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to create outlet" }, 500);
    }
  })
  .get("/:franchiseId", async (c) => {
    try {
      const franchiseId = c.req.param("franchiseId");
      const outlet = await db
        .select()
        .from(outlets)
        .where(eq(outlets.franchiseId, franchiseId));
      return c.json(outlet);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch outlets" }, 500);
    }
  })
  .get("/search/:franchiseId/:searchTerm", async (c) => {
    try {
      const franchiseId = c.req.param("franchiseId");
      const searchTerm = c.req.param("searchTerm");
      // Join outletMenu with outlets to filter by franchiseId
      const search = searchTerm
        ? like(sql`LOWER(${outletMenu.name})`, `%${searchTerm.toLowerCase()}%`)
        : undefined;
      const outletMenuItems = await db
        .select()
        .from(outletMenu)
        .innerJoin(outlets, eq(outletMenu.outletId, outlets.id))
        .where(
          and(
            eq(outlets.franchiseId, franchiseId),
            search
          )
        );

      if (outletMenuItems.length === 0) {
        return c.json({ message: "MENU NOT FOUND" }, 500);
      }

      return c.json({ outletMenuItems });
    } catch (error) {
      console.error("Error during search:", error);
      return c.json({ message: "Internal Server Error" }, 500);
    }
  })
  .delete("/:outletId/:url", async (c) => {
    const outletId = c.req.param("outletId");
    const url = decodeURIComponent(c.req.param("url"));

    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    try {
      const [deleteResult] = await db
        .delete(outlets)
        .where(eq(outlets.id, outletId))
        .returning();
      const result = await deleteFromCloudinary(url);
      if (!result) return c.json({ message: "Item not found" });

      if (!deleteResult) return c.json({ message: "Item not found" });

      return c.json({ message: "Item deleted successfully" });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to delete item" }, 500);
    }
  })
  .put("/:outletId", zValidator("json", outletSchema), async (c) => {
    const outletId = c.req.param("outletId");
    const user = await currentUser();
    const { name, image, description, openingTime, closingTime, phoneNumber } =
      c.req.valid("json");
    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    try {
      // Check if the menu item exists
      const [existingItem] = await db
        .select()
        .from(outlets)
        .where(eq(outlets.id, outletId));

      if (existingItem === null) {
        return c.json({ message: "Court not found" }, 200);
      }
      if (typeof image !== "string") {
        return c.json({ message: "Image is not in url form" }, 200);
      }

      if (
        existingItem.name === name &&
        existingItem.image === image &&
        existingItem.description === description &&
        existingItem.openingTime === openingTime &&
        existingItem.closingTime === closingTime &&
        existingItem.phoneNumber === phoneNumber
      ) {
        return c.json({ message: "No changes Found" }, 200);
      }
      // Perform the update
      const updateResult = await db
        .update(outlets)
        .set({
          name,
          image, // Ensure string
          description,
          openingTime,
          closingTime,
          phoneNumber,
        })
        .where(eq(outlets.id, outletId))
        .returning(); // Return the updated record

      return c.json({
        message: "Court updated successfully",
        data: updateResult,
      });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to update court" }, 500);
    }
  });
