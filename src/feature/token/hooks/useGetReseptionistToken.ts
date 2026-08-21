import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.reseptionistTokenData[":outletId"].$get;

export const useGetReseptionistToken = (outletId:string) => {
  return useQuery({
    queryKey: ["outletId",outletId],
    queryFn: async () => {
      const res = await api({param: { outletId }});
      const data = await res.json();
      return data;
    },
    refetchInterval: 10000,
  });
};
