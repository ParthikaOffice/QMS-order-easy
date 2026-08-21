import { client } from "@/rpc";
import { orderItemSchema } from "@/zodSchema/orderItemSchema";
import { z } from "zod";

const api = client.api.main.user.order.$post;
export const addToCart = async (item: z.infer<typeof orderItemSchema>[]) => {
  const res = await api({ json: { items: item } });
  if(!res.ok){
    throw await res.json();
  }
  const data = await res.json();
  return data;
};
