import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.token.$get;

export const useGetToken = () => {
  return useQuery({
    queryKey: ["token"],
    queryFn: async () => {
      const res = await api();
      const data = await res.json();
      return data;
    },
    refetchInterval: 10000,
  });
};
