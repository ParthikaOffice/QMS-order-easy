import { client } from "@/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const api = client.api.main.token[":outletId"].$delete;

export const useDeleteToken = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (outletId: string) => {
      const res = await api({ param: { outletId } });
      if (!res.ok) throw new Error("Failed to delete token");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["token"] });
    },
  });
};
