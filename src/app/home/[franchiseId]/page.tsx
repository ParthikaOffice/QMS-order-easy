import React from "react";
import Home from "@/components/HomePage/homePage";
import { currentUser } from "@/action/currentUser";
import { PagePropsPromise } from "@/types";
import { redirect } from "next/navigation";
import { client } from "@/rpc";

const api = client.api.main.admin.franchise.cheackexpiry[":franchiseId"].$get;
const getData = async (franchiseId:string)=>{
  try {
    const res = await api({ param: { franchiseId: franchiseId } });
    const data = await res.json();
    return data
  } catch (error) {
    console.log(error);
    return {
      boolean: false,
    }
  }
}

const Page = async (props: PagePropsPromise) => {
  const user = await currentUser();
  const params = await props.params
  const data =await getData(params.franchiseId)
  const superAdminRole = user?.role === "SUPERADMIN";

  if (data.boolean&&!(superAdminRole)) {
    return redirect(`/serviceexpired`);
  }

  return (
    <div>
      <Home 
        franchiseId={params.franchiseId} 
      />
    </div>
  );
};

export default Page;
