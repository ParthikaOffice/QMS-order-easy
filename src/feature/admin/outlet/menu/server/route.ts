import { currentUser } from "@/action/currentUser";
import { db } from "@/lib/db/db";
import { outletMenu } from "@/lib/db/schema";
import { deleteFromCloudinary } from "@/lib/utils/cloudinaryServer";
import { menuItemSchema } from "@/zodSchema/menuSchema";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";

export const menuRoutes = new Hono()
  .post("/", zValidator("json", menuItemSchema), async (c) => {
    const { name, image, price, outletId, fakePrice, description } = c.req.valid("json");
    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    // if (user.role !== "ADMIN") {
    //   return c.json({ message: "Forbidden" }, 403);
    // }

    // Check if outlet already exists
    const existingItem = await db
      .select()
      .from(outletMenu) // Use correct table name
      .where(and(eq(outletMenu.name, name),eq(outletMenu.outletId,outletId)));

    if (existingItem.length > 0) {
      return c.json({ message: "Item already exists" }, 400);
    }
    if (typeof image !== "string") {
      return c.json({ message: "Image is not in url form" }, 400);
    }

    try {
      // Insert new outlet, ensuring `image` is a string
      const newItem = await db
        .insert(outletMenu)
        .values({
          name,
          price: price.toString(), // Ensure price is a string
          description,
          fakePrice: fakePrice.toString(),
          image, // Ensure string
          outletId: outletId, // Assign OutletId correctly
        })
        .returning();

      return c.json({
        message: "Item added successfully",
        outlet: newItem,
      });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to add Item" }, 500);
    }
  })
  .get("/:outletId", async (c) => {
    try {
      const outletId = c.req.param("outletId");
      if (!outletId) {
        return c.json({ message: "Outlet ID is required" }, { status: 400 });
      }

      const menu = await db
        .select()
        .from(outletMenu)
        .where(eq(outletMenu.outletId, outletId));
        if(!menu){
          return c.json({ message: "Menu not found" }, { status: 201 });
        }
        return c.json(menu);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch Menu" }, { status: 500 });
    }
  })
  .get("/search", async (c) => {
    try {

      const menu = await db
        .select()
        .from(outletMenu);
        
        if(!menu){
          return c.json({ message: "Menu not found" }, { status: 201 });
        }
        return c.json(menu);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch Menu" }, { status: 500 });
    }
  })
  .delete("/:menuId/:url", async (c) => {
    const menuId = c.req.param("menuId");
    const url = decodeURIComponent(c.req.param("url"));

    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    try {
      // Convert menuId to a number if needed
      const parsedMenuId = menuId;

      const [deleteResult] = await db
        .delete(outletMenu)
        .where(eq(outletMenu.id, parsedMenuId))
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
  .put("/:menuId", zValidator("json", menuItemSchema), async (c) => {
    const menuId = c.req.param("menuId");
    if (!menuId) return c.json({ message: "Invalid menu ID" }, 400);

    const user = await currentUser();
    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    try {
      // Check if the menu item exists
      const [existingItem] = await db
        .select()
        .from(outletMenu)
        .where(eq(outletMenu.id, menuId));

      if (!existingItem) {
        return c.json({ message: "Item not found" }, 404);
      }

      // Get update data from request body
      const { name, image, price, outletId, fakePrice, description } = await c.req.valid("json");

      // Ensure valid price and image
      const updatedPrice = Number(price).toString();

      // Ensure there's an actual update
      if (
        existingItem.name === name &&
        parseFloat(existingItem.price) === parseFloat(updatedPrice) &&
        existingItem.image === image &&
        existingItem.description === description &&
        existingItem.fakePrice === String(fakePrice) &&
        existingItem.outletId === outletId
      ) {
        return c.json({ message: "No changes detected" }, 200);
      }

      // Perform the update
      const updateResult = await db
        .update(outletMenu)
        .set({
          name,
          price: updatedPrice, // Ensure number
          fakePrice:fakePrice.toString(),
          description,
          image: typeof image === "string" ? image : "", // Ensure string
          outletId,
        })
        .where(eq(outletMenu.id, menuId))
        .returning();

      return c.json({
        message: "Item updated successfully",
        data: updateResult,
      });
    } catch (error) {
      console.error("Update error:", error);
      return c.json({ message: "Failed to update item" }, 500);
    }
  });
