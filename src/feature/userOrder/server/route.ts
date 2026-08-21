import { currentUser } from "@/action/currentUser";
import { db } from "@/lib/db/db";
import { OrderItems, orders, outletToken } from "@/lib/db/schema";
import { orderItemSchema } from "@/zodSchema/orderItemSchema";
import { zValidator } from "@hono/zod-validator";
import { and, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

export const OrderItemsRoutes = new Hono()
  .post( "/",zValidator("json", z.object({ items: z.array(orderItemSchema) })),
    async (c) => {
      const { items } = c.req.valid("json"); // Array of menu items
      const user = await currentUser();
      const outletId = items[0].outletId;
      let ordersId = items[0].ordersId;
      if (!user || !user.id) {
        return c.json({ message: "Unauthorized" }, 401);
      }

      const invalidImages = items.some(
        (item) => typeof item.image !== "string"
      );
      if (invalidImages) {
        return c.json({ message: "Some images are not in URL form" }, 400);
      }

      const totalPrice = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const [existingOrder] = await db
        .select()
        .from(orders)
        .where(eq(orders.outletId, outletId));

      if (existingOrder) {
        if (
          existingOrder.status !== "COMPLETED" &&
          existingOrder.status !== "PROCESSING" &&
          existingOrder.status !== "CANCELED"
        ) {
          await db
            .delete(OrderItems)
            .where(eq(OrderItems.orderId, ordersId))
            .returning();
        }
        ordersId = existingOrder.id;
      }

      try {
        if (!existingOrder) {
          const [newOrder] = await db
            .insert(orders)
            .values({
              userId: user.id,
              outletId,
              totalPrice: totalPrice.toFixed(2),
            })
            .returning();

          ordersId = newOrder.id;

          if (!newOrder) {
            return c.json({ message: "Failed to create order" }, 500);
          }
        }
        if (existingOrder && existingOrder.status === "PROCESSING") {
          return c.json(
            {
              message: "please wait your order is in proccessing",
            },
            201
          );
        }
        if (
          existingOrder &&
          (existingOrder.status === "CANCELED" ||
            existingOrder.status === "COMPLETED")
        ) {
          const [newOrder] = await db
            .insert(orders)
            .values({
              userId: user.id,
              outletId,
              totalPrice: totalPrice.toFixed(2),
            })
            .returning();

          ordersId = newOrder.id;
        }
        if (existingOrder && existingOrder.status !== "PROCESSING") {
          await db
            .update(orders)
            .set({
              userId: user.id,
              outletId,
              totalPrice: totalPrice.toFixed(2),
            })
            .where(eq(orders.id, ordersId))
            .returning();
        }
        if (ordersId !== "11") {
          await db
            .insert(OrderItems)
            .values(
              items.map((item) => ({
                name: item.name,
                price: item.price.toString(),
                image: item.image,
                outletId: item.outletId,
                quantity: item.quantity.toString(),
                menuId: item.menuId,
                userId: user.id as string,
                orderId: ordersId,
              }))
            )
            .returning();
        }

        return c.json({
          message: "Order placed successfully",
          orderId: ordersId,
        });
      } catch (error) {
        console.error(error);
        return c.json({ message: "Failed to place order" }, 500);
      }
    }
  )
  .get("/o/:outletId/:userId", async (c) => {
    try {
      const outletId = c.req.param("outletId");
      const userId = c.req.param("userId");
      const user = await currentUser();
      if (!user || !user.id) {
        return c.json({ message: "Unauthorized" }, 401);
      }
      if (!outletId) {
        return c.json({ message: "Outlet ID is required" }, { status: 400 });
      }
      const [existingOrder] = await db
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.outletId, outletId),
            eq(orders.userId, userId),
            inArray(orders.status, ["PENDING", "PROCESSING"])
          )
        );
      if (!existingOrder)
        return c.json({ message: "You already completed this order" }, 201);

      const menu = await db
        .select()
        .from(OrderItems)
        .where(and(eq(OrderItems.orderId, existingOrder.id)));

      const updatedMenu = menu.map((item) => ({
        ...item,
        orderStatus: existingOrder.status,
        billStatus: existingOrder.billStatus,
        totalPrice: existingOrder.totalPrice,
      }));
      console.log(existingOrder.totalPrice)

      return c.json(updatedMenu, 201);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch Menu" }, { status: 500 });
    }
  })
  .get("/history/:outletId", async (c) => {
    try {
      const outletId = c.req.param("outletId");
      const user = await currentUser();
      if (!user || !user.id) {
        return c.json({ message: "Unauthorized" }, 401);
      }

      const existingOrder = await db
        .select()
        .from(orders)
        .where(eq(orders.outletId, outletId));

      if (!existingOrder)
        return c.json(
          { message: " Users have not placed any order yet " },
          201
        );

      return c.json(existingOrder);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch Menu" }, { status: 500 });
    }
  })
  .get("/history", async (c) => {
    try {
      const user = await currentUser();
      if (!user || !user.id) {
        return c.json({ message: "Unauthorized" }, 401);
      }
      // const menu = await db
      //   .select()
      //   .from(OrderItems)
      //   .where(
      //     and(eq(OrderItems.outletId, outletId), eq(OrderItems.userId, user.id))
      //   );
      const existingOrder = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, user.id));

      if (!existingOrder)
        return c.json({ message: " You have not placed any order yet " }, 201);
      return c.json(existingOrder);
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to fetch Menu" }, { status: 500 });
    }
  })
  .put("/cancel/:orderId", async (c) => {
    const orderId = c.req.param("orderId");
    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    try {
      // Convert menuId to a number if needed

      const [existingOrder] = await db
        .select({
          status: orders.status,
          userId: orders.userId,
          outletId: orders.outletId,
        })
        .from(orders)
        .where(eq(orders.id, orderId));

      if (!existingOrder) return c.json({ message: "Order not found" }, 201);

      if (
        existingOrder.status === "PENDING" ||
        existingOrder.status === "PROCESSING"
      ) {
        await db
          .update(orders)
          .set({ status: "CANCELED" })
          .where(eq(orders.id, orderId));

        await db
          .delete(outletToken)
          .where(
            and(
              eq(outletToken.userId, existingOrder.userId),
              eq(outletToken.outletId, existingOrder.outletId)
            )
          );

        return c.json({ message: "Your order is canceled" }, 201);
      }

      // if (!deleteResult) return c.json({ message: "Item not found" });

      return c.json({ message: "Item deleted successfully" });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to delete item" }, 500);
    }
  })
  .put("/:orderId", async (c) => {
    const orderId = c.req.param("orderId");
    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }

    try {
      // Convert menuId to a number if needed

      const [existingOrder] = await db
        .select({
          status: orders.status,
          userId: orders.userId,
          outletId: orders.outletId,
          billStatus: orders.billStatus,
        })
        .from(orders)
        .where(eq(orders.id, orderId));

      if (!existingOrder) return c.json({ message: "Order not found" }, 201);

      if (
        existingOrder.status === "PENDING" &&
        existingOrder.billStatus === "PAID"
      ) {
        await db
          .update(orders)

          .set({ status: "PROCESSING" })
          .where(eq(orders.id, orderId));
        return c.json({ message: "your order is accepted" }, 201);
      }
      if (
        existingOrder.status === "PROCESSING" &&
        existingOrder.billStatus === "PAID"
      ) {
        await db
          .update(orders)
          .set({ status: "COMPLETED" })
          .where(eq(orders.id, orderId));

        await db
          .delete(outletToken)
          .where(
            and(
              eq(outletToken.userId, existingOrder.userId),
              eq(outletToken.outletId, existingOrder.outletId)
            )
          );
        return c.json({ message: "your order is Completed" }, 201);
      }
      // if (!deleteResult) return c.json({ message: "Item not found" });
      if (existingOrder.billStatus === "UNPAID") {
        return c.json({ message: "Bill is not paid yet" });
      }
      return c.json({ message: "order aleady completed" });
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to delete item" }, 500);
    }
  })
  .put("/changepaymentstatus/:orderId", async (c) => {
    const orderId = c.req.param("orderId");
    const user = await currentUser();

    if (!user || !user.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    try {
      // Convert menuId to a number if needed

      const [existingOrder] = await db
        .select({
          status: orders.status,
          userId: orders.userId,
          outletId: orders.outletId,
        })
        .from(orders)
        .where(eq(orders.id, orderId));

      if (!existingOrder) return c.json({ error: "Order not found" }, 400);

      if (existingOrder.status === "PENDING") {
        await db
          .update(orders)
          .set({ billStatus: "PAID" })
          .where(eq(orders.id, orderId));
        return c.json({ message: "order is marked as paid" }, 201);
      }
      if (existingOrder.status === "PROCESSING")
        return c.json({ error: "order is already in processsing" }, 500);
      if (existingOrder.status === "COMPLETED")
        return c.json({ error: "order is already Completed" }, 500);
      if (existingOrder.status === "CANCELED")
        return c.json({ error: "order is already Canceled" }, 500);

      return c.json(
        {
          error: "No Order found",
        },
        400
      );
    } catch (error) {
      console.error(error);
      return c.json({ message: "Failed to delete item" }, 500);
    }
  });
