import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.admin.franchise.$get;

export const useGetFranchise = () => {
  return useQuery({
    queryKey: ["franchise"],
    queryFn: async () => {
        const res = await api(); 
        const data = await res.json();
        return data;
      },
      refetchInterval: 10000,
    });
  };
  
