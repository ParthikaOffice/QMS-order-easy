import { z } from "zod";

export const orderItemSchema = z.object({
  name: z.string().min(2, {
    message: "Name should be at least 2 characters long",
  }),
  image: z.string().min(1, {
    message: "Image is required",
  }),
  price: z.number().min(1, {
    message: "Price should be a positive number",
  }),
  outletId: z.string().min(2, {
    message: "outletId should be at least 2 characters long",
  }),
  quantity: z.number().min(1, {
    message: "quantity should be a positive number",
  }),
  billStatus:z.string().optional(),
  ordersId: z.string().min(2, {
    message: "ordersId should be at least 2 characters long",
  }),
  menuId: z.string().min(2, {
    message: "menuId should be at least 2 characters long",
  }),
});
