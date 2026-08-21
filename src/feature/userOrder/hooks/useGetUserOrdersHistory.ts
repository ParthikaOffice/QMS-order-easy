import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.user.order.history.$get

export const useGetUserOrderHistory = () => {
  return useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const res = await api(); 
      const data = await res.json();
      return data;
    },
    refetchInterval: 10000,
  });
};