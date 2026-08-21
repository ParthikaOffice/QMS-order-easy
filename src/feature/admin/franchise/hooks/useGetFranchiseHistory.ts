import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.admin.franchise.history[":franchiseId"].$get;

export const useGetFranchiseHistory = (franchiseId:string) => {
  return useQuery({
    queryKey: ["franchiseId", franchiseId],
    queryFn: async () => {
      const res = await api({ param: { franchiseId } }); 
      const data = await res.json();
      return data;
    },
  });
};
