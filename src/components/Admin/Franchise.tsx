"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useGetFranchise } from "@/feature/admin/franchise/hooks/useGetFranchise";
import LoadingScreen from "../loadingScreen/LoadingScreen";
import AddFranchiseButton from "./AddFranchiseButton";
import DeleteFranchise from "./DeleteFranchise";
import UpdateFranchise from "./UpdateFranchise";
import Link from "next/link";
import FranchiseHistory from "./FranchiseHistory";

const Franchise = () => {
  const { data: unSortedFranchises, isLoading } = useGetFranchise();
  const franchises = Array.isArray(unSortedFranchises)
  ? unSortedFranchises.slice().sort((a, b) => a.name.localeCompare(b.name))
  : [];

  return (
    <div>
      <div className="relative min-h-screen  w-full bg-blue-200 bg-cover bg-center bg-fixed justify-items-center">
        <div className="flex justify-items-center">
          <AddFranchiseButton />
          {/* Scrolling content container  */}
          <div className=" grid grid-cols-1 gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols- xl:grid-cols-4 mt-40 justify-items-center p-4 w-full no-scrollbar">
            {isLoading ? (
              <LoadingScreen />
            ) : !Array.isArray(franchises) || franchises.length === 0 ? (
              <p className="text-black text-lg justify-items-center">
                No franchie found.
              </p>
            ) : (
              franchises.map(
                (franchise: {
                  id: string;
                  name: string;
                  phoneNumber: string | null;
                  createdAt: string | null;
                  updatedAt: string | null;
                  expireAt: string;
                }) => (
                  <Card
                    key={franchise.id}
                    className="relative bg-transparent/5 backdrop-blur-sm p-1 max-h-fit"
                  >
                    <CardHeader>
                      <CardTitle>{franchise.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div>
                        <div className="flex gap-1">
                          <p className="font-bold">Created on :</p>
                          <p>
                            {franchise.createdAt
                              ? franchise.createdAt.split("T")[0]
                              : "N/A"}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <p className="font-bold">Updated on : </p>
                          <p>
                            {franchise.updatedAt
                              ? franchise.updatedAt.split("T")[0]
                              : "N/A"}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <p className="font-bold">Expires on : </p>
                          <p>
                            {franchise.expireAt
                              ? franchise.expireAt.split("T")[0]
                              : "N/A"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardDescription className="z-10 flex justify-between">
                          <div className="z-10">
                            <UpdateFranchise
                              franchiseId={franchise.id}
                              franchise={{
                                name: franchise.name,
                                phoneNumber: franchise.phoneNumber || "",
                                expireAt: franchise.expireAt,
                              }}
                            />
                          </div>
                          <div  className="z-10">
                          <FranchiseHistory franchiseId={franchise.id}/>
                          </div>
                          <div className="z-10">
                            <DeleteFranchise franchiseId={franchise.id} />
                          </div>
                    </CardDescription>
                    <CardFooter className="flex justify-between">
                      <div>
                        <div className="gap-5 z-10 flex">
                          <div className="z-10"></div>
                          <div className="z-10"></div>
                        </div>
                      </div>
                    </CardFooter>
                    <Link
                      href={`/admin/${franchise.id}/outlet/`}
                      className="absolute inset-0"
                    ></Link>
                  </Card>
                )
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Franchise;
