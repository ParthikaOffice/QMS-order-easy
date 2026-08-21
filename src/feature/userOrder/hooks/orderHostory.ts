import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.user.order.history[":outletId"].$get

export const useGetOrderHistory = (outletId:string) => {
  return useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const res = await api({ param: { outletId } }); 
      const data = await res.json();
      return data;
    },
  });
};