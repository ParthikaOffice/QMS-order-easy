import { db } from "@/lib/db/db";
import { outlets } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

export const checkOrderTiming = new Hono().post("/:outletId", async (c) => {
  const outletId = c.req.param("outletId");
  const [time] = await db
    .select({
      openingTime: outlets.openingTime,
      closingTime: outlets.closingTime,
    })
    .from(outlets)
    .where(eq(outlets.id, outletId));

  // const getCurrentTime = (): string => {
  //   const now = new Date();
  //   const hours = String(now.getHours()).padStart(2, "0");
  //   const minutes = String(now.getMinutes()).padStart(2, "0");
  //   return `${hours}:${minutes}`;
  // };
  const getCurrentTime = (): string => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC +5:30
    const istTime = new Date(now.getTime() + istOffset);
  
    const hours = String(istTime.getUTCHours()).padStart(2, "0");
    const minutes = String(istTime.getUTCMinutes()).padStart(2, "0");
  
    return `${hours}:${minutes}`;
  };
  
  const orderTime = getCurrentTime(); // Example Output: "14:30"
  const openingTime = time.openingTime;
  const closingTime = time.closingTime;

  const isWithinOperatingHours = (
    currentTime: string,
    openingTime: string,
    closingTime: string
  ) => {
    // Convert time strings to numbers (e.g., "10:30" → 1030, "20:00" → 2000)
    const timeToNumber = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 100 + minutes;
    };

    const current = timeToNumber(currentTime);
    const opening = timeToNumber(openingTime);
    const closing = timeToNumber(closingTime);

    return current >= opening && current <= closing;
  };

  // Example Usage

  return c.json(!isWithinOperatingHours(orderTime, openingTime, closingTime))
});
