import { z } from "zod";
import { phoneSchema } from ".";

export const outletSchema = z.object({
  name: z.string().min(2, {
    message: "Name should be at least 2 characters long",
  }),
  image: z.union([
    z.instanceof(File),
    z.string().min(1, { message: "Image is required" }), // Ensures a non-empty string
  ]),
  description: z.string().min(10, {
    message: "Description should be at least 10 characters long",
  }),
  franchiseId: z.string().min(2, {
    message: "franchiseId should be at least 2 characters long",
  }),
  phoneNumber: phoneSchema,
  openingTime: z.string().min(2, {
    message: "Name should be at least 2 characters long",
  }),
  closingTime: z.string().min(2, {
    message: "Name should be at least 2 characters long",
  }),
});
