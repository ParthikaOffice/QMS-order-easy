import { currentUser } from "@/action/currentUser";
import Menu from "@/components/menu/Menu";
import { client } from "@/rpc";
import { PagePropsPromise } from "@/types";
import { redirect } from "next/navigation";

const api = client.api.main.admin.franchise.cheackexpiry[":franchiseId"].$get;

const page = async (props: PagePropsPromise) => {
  const params = await props.params;
  const user = await currentUser();

  const res = await api({ param: { franchiseId: params.franchiseId } });
  const data = await res.json();
  if (data.boolean && user && user.role !== "SUPERADMIN") {
    return redirect(`/serviceexpired`);
  }
  return (
    // <div className="bg-[url('/images/banner.jpg')] bg-cover bg-center min-h-screen w-screen">
    <div className="bg-blue-200 bg-cover bg-center min-h-screen w-screen">
      <Menu outletId={params.outletId} />
    </div>
  );
};

export default page;
