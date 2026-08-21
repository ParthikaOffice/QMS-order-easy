import { currentUser } from "@/action/currentUser";
import Cart from "@/components/cart/Cart";
import { client } from "@/rpc";
import { PagePropsPromise } from "@/types";
import { redirect } from "next/navigation";

const api = client.api.main.admin.franchise.cheackexpiry[":franchiseId"].$get;

const page = async (prop: PagePropsPromise) => {
  const params = await prop.params;
  const user = await currentUser();
  const res = await api({ param: { franchiseId: params.franchiseId } });
  const data = await res.json();

  if (data.boolean && user && user.role !== "SUPERADMIN") {
    return redirect(`/serviceexpired`);
  }
  return (
    <div>
      <Cart/>
    </div>
  );
};

export default page;
