import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.admin.outlet[":franchiseId"].$get;

export const useGetOutlets = (franchiseId:string) => {
  return useQuery({
    queryKey: ["outlets"], // Unique key for caching
    queryFn: async () => {
      const res = await api({param: { franchiseId }});
      const data = await res.json();
      return data; // returned json formatted data
    },
    refetchInterval: 10000,
  });
};
