import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.user.order.o[":outletId"][":userId"].$get

export const useGetOrderItems = (outletId:string,userId:string) => {
  return useQuery({
    queryKey: ["cart_outlet_id",outletId],
    queryFn: async () => {
      const res = await api({ param: { outletId, userId } }); 
      const data = await res.json();
      return data;
    },
    refetchInterval: 10000,
  });
};
//4611999