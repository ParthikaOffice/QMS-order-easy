import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.admin.franchise.name[":franchiseId"].$get;

export const useGetFranchiseName = (franchiseId:string) => {
  return useQuery({
    queryKey: ["franchiseName"],
    queryFn: async () => {
      const res = await api({param:{franchiseId}}); 
      const data = await res.json();
      return data;
    },
  });
};
