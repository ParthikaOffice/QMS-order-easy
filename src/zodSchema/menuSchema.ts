import { z } from "zod";

export const menuItemSchema = z.object({
  name: z.string().min(2, {
    message: "Name should be at least 2 characters long",
  }),
  image: z.union([
    z.instanceof(File),
    z.string().min(1, { message: "Image is required" }), // Ensures a non-empty string
  ]),
  fakePrice: z.number().min(1, {
    message: "Price should be empty or a positive number",
}),
  price: z.number().min(1, {
    message: "Price should be empty or a positive number",
}),
outletId:z.string().min(2, {
  message: "outletId should be at least 2 characters long",
}),
description:z.string().min(2, {
  message: "description should be at least 2 characters long",
})
});

