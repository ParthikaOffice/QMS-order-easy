import { client } from "@/rpc";
const api = client.api.main.checkordertime[":outletId"].$post;

export const useCheckOrderTiming = async (outletId:string) => {
  
    const res = await api({param: { outletId }});
    const data = await res.json();
    return data;

};
