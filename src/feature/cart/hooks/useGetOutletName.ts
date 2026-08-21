import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.cart[':outletId'].$get
export const useGetOutletName = (outletId: string) => {
  return useQuery(
    {
      queryKey: ["outlets", outletId],
      queryFn: async () => {
        if(outletId===""){
          return null;
        }else{
          const res = await api({ param: { outletId } }); 
          const data = await res.json();// make sure the data is in json format
          return data;
        }
    },
  }); 
};