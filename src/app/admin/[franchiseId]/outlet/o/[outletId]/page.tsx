// import Navbar from "@/components/menu/Asia_Seven_Menu/navbar";
import { currentUser } from "@/action/currentUser";
import AdminMenu from "@/components/menu/AdminMenu";
import { homeUrl } from "@/config/routesConfig";
import { client } from "@/rpc";
import { PagePropsPromise } from "@/types";
import { redirect } from "next/navigation";

const api = client.api.main.admin.franchise.cheackexpiry[":franchiseId"].$get;


const Page = async (props: PagePropsPromise) => {
  const user = await currentUser();
  const params = await props.params;
    const res = await api({ param: { franchiseId: params.franchiseId } });
    const data = await res.json();
  
    if (user && data.boolean && user.role !== "SUPERADMIN") {
      return redirect(`/serviceexpired`);
    }
  if (user && user.role !== "ADMIN" && user.role !== "RECEPTIONIST" && user.role !== "SUPERADMIN") {
    return redirect(`${homeUrl}/${params.franchiseId})`);
  }

  // if (!user?.phone) {
  //   return redirect(homeUrl);
  // }
  if (user?.role === "RECEPTIONIST") {
    const api = client.api.main.urlid[":phone"].$get;
    if (user?.phone) {
      const res = await api({ param: { phone: user.phone } });
      const b = await res.json();
      if ("outletId" in b) {
        if (params.outletId !== b.outletId) {
          redirect(`/admin/${params.franchiseId}/outlet/o/${b.outletId}`);
        }
      }
    }
  }

  return <AdminMenu outletId={params.outletId} />;
};

export default Page;
