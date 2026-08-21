import { currentUser } from "@/action/currentUser";
import { startOfDay, endOfDay } from "date-fns"; // Helps in filtering date ranges
import { db } from "@/lib/db/db";
import { outlets, outletToken, users } from "@/lib/db/schema";
import { inArray, and, eq, gte, lt } from "drizzle-orm";
import { Hono } from "hono";

export const tokenRoutes = new Hono()
  .post("/:outletId", async (c) => {
    const outletId = c.req.param("outletId");
    const user = await currentUser();
    if (!user) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    const userId = user.id;
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);

    // Fetch the latest token for the outlet
    const [tokenNo] = await db
      .select({
        token: outletToken.token,
      })
      .from(outletToken)
      .where(
        and(
          gte(outletToken.createdAt, todayStart),
          lt(outletToken.createdAt, todayEnd),
          eq(outletToken.outletId, outletId)
        )
      );

    // Fetch the existing token for the current user in the outlet
    const [existingToken] = await db
      .select({ token: outletToken.token })
      .from(outletToken)
      .where(
        and(eq(outletToken.outletId, outletId), eq(outletToken.userId, userId!))
      );


    let newToken: string;
    // If the user already has a token, return it
    if (existingToken && tokenNo ) {
      newToken = (parseInt(tokenNo.token, 10) + 1).toString();
      await db
        .update(outletToken)
        .set({ token: newToken })
        .where(and(eq(outletToken.outletId, outletId),eq(outletToken.userId, userId!)));
      return c.json({ message: `Your token number is: ${newToken}` }, 200);
    }

    // If no token exists for the outlet, start from "1"
    if (!tokenNo) {
      newToken = "1";
    } else {
      // Otherwise, increment the last token
      newToken = (parseInt(tokenNo.token, 10) + 1).toString();
    }

    // Insert the new token into the database
    await db
      .insert(outletToken)
      .values({ userId: userId!, outletId: outletId, token: newToken });

    return c.json({ message: `Your token number is: ${newToken}` }, 200);
  })

  .get("/", async (c) => {
    const user = await currentUser();
    if (!user || !user.id) {
      return c.json({ message: "Unauthorized" }, 401);
    }
    

    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const userId = user.id;

    // Fetch outlet tokens for the user
    const tokens = await db
      .select({
        outletId: outletToken.outletId,
        token: outletToken.token,
      })
      .from(outletToken)
      .where(
        and(
          eq(outletToken.userId, userId),
          gte(outletToken.createdAt, todayStart),
          lt(outletToken.createdAt, todayEnd)
        )
      );

    const outletIds = tokens.map((t) => t.outletId);
    if (outletIds.length === 0) {
      return c.json({ message: "No token found" }, 200); // Use 200 instead of 201
    }

    // Fetch outlet names
    const outletNames = await db
      .select({
        id: outlets.id,
        name: outlets.name,
      })
      .from(outlets)
      .where(inArray(outlets.id, outletIds));

    // Create a map of outlet names
    const outletMap = new Map(outletNames.map((o) => [o.id, o.name]));

    // Attach outlet names to the token list
    const result = tokens.map((t) => ({
      id: t.outletId,
      name: outletMap.get(t.outletId) || "Unknown Outlet",
      token: t.token,
    }));

    return c.json(result);
  })

  .delete("/:outletId", async (c) => {
    try {
      const outletId = c.req.param("outletId");
      const user = await currentUser();

      if (!user || !user.id) {
        return c.json({ message: "Unauthorized" }, 401);
      }

      const userId = user.id;
      const now = new Date();
      const todayStart = startOfDay(now); // Today 00:00:00
      const todayEnd = endOfDay(now); // Today 23:59:59

      // Check for existing token only from today
      const [existingToken] = await db
        .select({ token: outletToken.token, createdAt: outletToken.createdAt })
        .from(outletToken)
        .where(
          and(
            eq(outletToken.outletId, outletId),
            eq(outletToken.userId, userId),
            gte(outletToken.createdAt, todayStart), // Only tokens created today
            lt(outletToken.createdAt, todayEnd)
          )
        );

      if (!existingToken) {
        return c.json({ message: "No token found for today to delete" }, 404);
      }

      // Use a transaction to delete only today's token and generate a new one
      // Fetch today's latest token for the outlet
      // Convert token to integer safely
      // Delete only today's token
      await db
        .delete(outletToken)
        .where(
          and(
            eq(outletToken.outletId, outletId),
            eq(outletToken.userId, userId),
            gte(outletToken.createdAt, todayStart),
            lt(outletToken.createdAt, todayEnd)
          )
        );

      return c.json({ message: `Your token deleted succesfully` }, 200);
    } catch (error) {
      console.error("Error Deleting token", error);
      return c.json({ message: "Failed to delete token" }, 500);
    }
  });

export const reseptionistTokenData = new Hono()
.get("/:outletId", async (c) => {
  const adminUser = await currentUser();
  const now = new Date();
  const todayStart = startOfDay(now); // Today 00:00:00
  const todayEnd = endOfDay(now); // Today 23:59:59
  if (!adminUser) {
    return c.json({ message: "Unauthorized" }, 401);
  }

  const outletId = c.req.param("outletId"); // Get outletId from request params

  // Fetch all user IDs for the given outlet ID
  const tokens = await db
    .select({ userId: outletToken.userId, token: outletToken.token })
    .from(outletToken)
    .where(
      and(
        eq(outletToken.outletId, outletId),
        gte(outletToken.createdAt, todayStart), // Only tokens created today
        lt(outletToken.createdAt, todayEnd)
      )
    );

  if (tokens.length === 0) {
    return c.json({ message: "No tokens found for this outlet" }, 200);
  }

  // Extract unique user IDs from tokens
  const userIds = [...new Set(tokens.map((t) => t.userId))];

  // Fetch user names for the extracted user IDs
  const usersData = await db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(inArray(users.id, userIds));

  // Map user IDs to their names
  const userMap = new Map(usersData.map((u) => [u.id, u.name]));

  // Attach user names to the tokens list
  const result = tokens.map((t) => ({
    userName: userMap.get(t.userId) || "Unknown User",
    token: t.token,
    userId: t.userId,
  }));

  return c.json(result);
});
