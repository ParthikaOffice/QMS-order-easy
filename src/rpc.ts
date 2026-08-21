import { hc } from "hono/client";
import { Apptype } from "./app/api/main/[[...route]]/route";

export  const client = hc<Apptype>(process.env.NEXT_PUBLIC_BASE_URL!)
