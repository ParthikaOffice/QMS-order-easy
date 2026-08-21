import { client } from "@/rpc";
import { useMutation } from "@tanstack/react-query";

const api = client.api.main.user.order[":orderId"].$put

export const useUpdateOrderState = () => {
  return useMutation({
    mutationFn: async (orderId:string) => {
      const res = await api({ param: { orderId } }); 
      const data = await res.json();
      return data; // Assuming res is already JSON
    },
  });
};
