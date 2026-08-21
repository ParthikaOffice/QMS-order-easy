import { db } from "@/lib/db/db";
import { franchise, outlets } from "@/lib/db/schema"; // Adjust the import path as necessary
import { eq } from "drizzle-orm";
import { Hono } from "hono";

export const cartRoutes = new Hono().get(
  //3 inputs to hono: endpoint,schema,function;
  "/:outletId",

  async (c) => {
    const outletId = c.req.param("outletId");
    const outlet = await db
      .select({ name: outlets.name, image:outlets.image})
      .from(outlets)
      .where(eq(outlets.id, outletId));
    return c.json(outlet);
  }
);

export const getUrlId = new Hono().get("/:phone", async (c) => {
  const phone = c.req.param("phone");

  const [outletRecord] = await db
    .select({ id: outlets.id })
    .from(outlets)
    .where(eq(outlets.phoneNumber, phone));

  if (!outletRecord) {
    return c.json({ message: "Outlet not found" }, 404);
  }

  return c.json({ urlId: outletRecord.id });
})
.get("/admin/:phone", async (c) => {
  const phone = c.req.param("phone");


    const [franchiseRecord] = await db
      .select({ id: franchise.id })
      .from(franchise)
      .where(eq(franchise.phoneNumber, phone));

    console.log(franchiseRecord)

    if (!franchiseRecord) {
      return c.json({ message: "Franchise not found" }, 404);
    }

    return c.json({ urlId: franchiseRecord.id });
});

