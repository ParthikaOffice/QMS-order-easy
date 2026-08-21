import { franchiseRoutes } from "@/feature/admin/franchise/server/route";
import { menuRoutes } from "@/feature/admin/outlet/menu/server/route";
import { outletRoutes } from "@/feature/admin/outlet/server/route";
import authRoute from "@/feature/auth/server/route";
import { cartRoutes, getUrlId } from "@/feature/cart/server/route";
import { checkOrderTiming } from "@/feature/checkOrderTiming/server/route";
import { reviewRoutes } from "@/feature/rewiew/server/route";
import { reseptionistTokenData, tokenRoutes } from "@/feature/token/server/route";
import { uploads } from "@/feature/uploads/route";
import { OrderItemsRoutes } from "@/feature/userOrder/server/route";
import { Hono } from "hono";
import { handle } from "hono/vercel";

const app = new Hono().basePath("/api/main");

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app
  .route("/auth", authRoute)
  .route("/uploads", uploads)
  .route("/admin/outlet", outletRoutes)
  .route("/admin/menu", menuRoutes)
  .route("/cart", cartRoutes)
  .route("/urlid", getUrlId)
  .route("/token",tokenRoutes)
  .route("/admin/franchise", franchiseRoutes)
  .route("/reseptionistTokenData",reseptionistTokenData )
  .route("/checkordertime",checkOrderTiming)
  .route("/user/order",OrderItemsRoutes)
  .route("/user/review",reviewRoutes);


export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const PATCH = handle(app);

export type Apptype = typeof routes;
