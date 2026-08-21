import { client } from "@/rpc";
import { franchiseSchema } from "@/zodSchema/franchiseSchema.";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

const api = client.api.main.admin.franchise[":franchiseId"].$put;

export const useUpdateFranchise = () => {
    const queryClient = useQueryClient();

    return useMutation({
    mutationFn: async ({ franchiseId, values  }: { franchiseId: string, values: z.infer<typeof franchiseSchema> }) => {
        const res = await api({ param: { franchiseId },   json: {
            name: values.name,
            phoneNumber: values.phoneNumber,
            expireAt: values.expireAt,
          }, });
      const data = await res.json();
      return data;
    },
    onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ["franchise"] });
    }
  });
};
