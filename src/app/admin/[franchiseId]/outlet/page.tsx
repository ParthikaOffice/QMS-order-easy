import { currentUser } from "@/action/currentUser";
import Outlet from "@/components/Outlet/Outlet";
import { homeUrl } from "@/config/routesConfig";
import { redirect } from "next/navigation";
import { PagePropsPromise } from "@/types";
import { client } from "@/rpc";

const api = client.api.main.admin.franchise.cheackexpiry[":franchiseId"].$get;

const Page = async (props: PagePropsPromise) => {
  const params = await props.params;
  const user = await currentUser();
  const res = await api({ param: { franchiseId: params.franchiseId } });
  const expiry = await res.json();
  const urlId = client.api.main.urlid.admin[":phone"].$get;
  const resUrlId = await urlId({ param: { phone: user?.phone||"" } });
  const data = await resUrlId.json();

  if (user && expiry.boolean && user.role !== "SUPERADMIN") {
    return redirect(`/serviceexpired`);
  }
  if (user && user.role !== "ADMIN" && user.role !== "SUPERADMIN") {
    return redirect(`${homeUrl}/${params.franchiseId}`);
  }
  if (user?.role === "ADMIN") {
    if (user?.phone) {
      if ("urlId" in data) {
        if (params.franchiseId !== data.urlId) {
          redirect(`/admin/${data.urlId}/outlet`);
        }
      }
    }
  }

  return (
    <div>
      <Outlet franchiseId={params.franchiseId} />
    </div>
  );
};

export default Page;
