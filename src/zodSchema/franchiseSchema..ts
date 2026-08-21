import { z } from "zod";
import { phoneSchema } from ".";

export const franchiseSchema = z.object({
  name: z.string().min(1, "Brand name is required"),
  phoneNumber: phoneSchema,
  expireAt: z.string(),
});
