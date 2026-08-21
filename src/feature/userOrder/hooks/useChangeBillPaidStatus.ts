import { client } from "@/rpc";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

const api = client.api.main.user.order.changepaymentstatus[":orderId"].$put;
export const useChangeBillPaidStatus = () => {
  return useMutation({
    mutationFn: async (orderId:string) => {
      const res = await api({ param: { orderId } }); 
      if(!res?.ok)throw await res.json();
      const data = await res.json();
      toast.success(data.message);
      return data; // Assuming res is already JSON

    },
  });
};