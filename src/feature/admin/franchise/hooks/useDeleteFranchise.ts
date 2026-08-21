import { client } from "@/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const api = client.api.main.admin.franchise[":franchiseId"].$delete;

export const useDeleteFranchise = () => {
    const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ franchiseId }: { franchiseId: string }) => {
        const res = await api({ param: { franchiseId } });
      const data = await res.json();
      return data; // Assuming res is already JSON
    },
    onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["franchise"] });
    }
  });
};
