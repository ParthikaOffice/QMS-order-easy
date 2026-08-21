"use client";
import { currentUser } from "@/action/currentUser";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import Franchise from "@/components/Admin/Franchise";

const Page = () => {
  const router = useRouter();
  const params = useParams();
  const franchiseId = Array.isArray(params.franchiseId)
    ? params.franchiseId[0]
    : params.franchiseId || "";

  useEffect(() => {
    const loadUser = async () => {
      const user = await currentUser();
      console.log({ user });

      if (user && user.role !== "SUPERADMIN") {
        router.back();
      }
    };
    loadUser();
  }, [router, franchiseId]);

  return (
    <div className="bg-blue-200 h-screen">
      <Franchise />
    </div>
  );
};

export default Page;
