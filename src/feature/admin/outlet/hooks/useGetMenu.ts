import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";


const api = client.api.main.admin.menu[':outletId'].$get

export const useGetmenu = (outletId: string) => {
  return useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const res = await api({ param: { outletId } }); 
      const data = await res.json();// make sure the data is in json format
      return data;
    },
    refetchInterval: 10000,
  });
};


const api1 = client.api.main.admin.outlet.search[":franchiseId"][":searchTerm"].$get

export const useGetAllMenu = (franchiseId: string,searchTerm:string) => {
  return useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const res = await api1({ param: { franchiseId,searchTerm } }); 
      const data = await res.json();// make sure the data is in json format
      return data;
    },
  });
};


