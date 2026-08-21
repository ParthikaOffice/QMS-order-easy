import { Hono } from "hono";
import { db } from "@/lib/db/db"; // Adjust based on your DB setup
import { ilike, desc, count } from "drizzle-orm";
import { outlets } from "@/lib/db/schema";

export const app = new Hono()
.get("/search", async (c) => {
  try {
    // Get search query from request
    const query = c.req.query();
    const search = query.search || ""; // Default to empty string
    const limit = query.limit ? parseInt(query.limit, 10) : 15; // Default limit: 15
    const page = query.page ? parseInt(query.page, 10) : 1; // Default page: 1
    const offset = (page - 1) * limit; // Calculate offset for pagination

    // Filter outlets by name using ILIKE (case-insensitive search)
    const baseConditions = search ? ilike(outlets.name, `%${search}%`) : undefined;
    // Fetch outlets and total count
    const [outletsData, totalRecords] = await Promise.all([
      db
        .select()
        .from(outlets)
        .where(baseConditions)
        .orderBy(desc(outlets.createdAt))
        .offset(offset)
        .limit(limit),
      db
        .select({ total: count() })
        .from(outlets)
        .where(baseConditions),
    ]);

    return c.json({
      searchQuery: search,
      data: outletsData,
      pagination: {
        total: +totalRecords[0].total,
        page,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching outlets:", error);
    return c.json({ error: "Failed to fetch outlets" }, 500);
  }
});

export default app;
