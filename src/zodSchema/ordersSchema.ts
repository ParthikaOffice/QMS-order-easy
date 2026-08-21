import { z } from "zod";

export const ordersSchema = z.object({
  totalPrice: z.number().min(1, {
    message: "Price should be a positive number",
  }),
  outletId: z.string().min(2, {
    message: "outletId should be at least 2 characters long",
  }),
  menuId: z.string().min(2, {
    message: "menuId should be at least 2 characters long",
  }),
});