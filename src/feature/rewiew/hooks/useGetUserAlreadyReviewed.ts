import { client } from "@/rpc";
const api = client.api.main.user.review.currrentuser[":outletId"].$get;

export const useGetUserAlreadyReviewed = async (outletId:string) => {
  
    const res = await api({param: { outletId }});
    const data = await res.json();
    return data;

};
