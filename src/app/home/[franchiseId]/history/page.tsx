import UserOrderHistory from "@/components/History/UserHistory";
import { client } from "@/rpc";
import { redirect } from "next/navigation";
import React from "react";
import { PagePropsPromise } from "@/types";
import { currentUser } from "@/action/currentUser";

const api = client.api.main.admin.franchise.cheackexpiry[":franchiseId"].$get;

const Page = async (props: PagePropsPromise) => {
  const params = await props.params;
  const user = await currentUser();
  const res = await api({ param: { franchiseId: params.franchiseId } });
  const data = await res.json();

  if (data.boolean && user && user.role !== "SUPERADMIN") {
    redirect(`/serviceexpired`);
  }
  return (
    <div>
      <UserOrderHistory />
    </div>
  );
};

export default Page;
