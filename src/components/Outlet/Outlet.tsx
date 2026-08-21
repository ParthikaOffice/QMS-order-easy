"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useGetOutlets } from "@/feature/admin/outlet/hooks/useGetOutlets";
import Image from "next/image";
import Link from "next/link";
import LoadingScreen from "../loadingScreen/LoadingScreen";
import AddOutletButton from "./AddOutletButton";
import Update from "./UpdateOutlet";
import Delete from "./DeleteOutlet";

interface frachiseIdProps {
  franchiseId: string;
}

const OutletPage = ({franchiseId}: frachiseIdProps) => {
  const { data: unSortedOutlets, isLoading } = useGetOutlets(franchiseId);
    const outlets = Array.isArray(unSortedOutlets)
    ? unSortedOutlets.slice().sort((a, b) => a.name.localeCompare(b.name))
    : [];
  // if(outlets){ 
  //   if (franchiseId===outlets[0].franchiseId){ {
  //     return <div>Franchise not found</div>;
  //   } 
  // }
  return (
    <div>
      <div className="relative min-h-screen  w-full bg-blue-200 bg-cover bg-center bg-fixed justify-items-center">
        <div className="flex justify-items-center">
          <AddOutletButton />

          {/* Scrolling content container  */}
          <div className=" grid grid-cols-1 gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 mt-40 justify-items-center p-4 w-full no-scrollbar">
            {isLoading ? (
              <LoadingScreen />
            ) : !Array.isArray(outlets) || outlets.length === 0 ? (
              <p className="text-black text-lg justify-items-center">
                No outlets found.
              </p>
            ) : (
              outlets.map(
                (outlet: {
                  id: string;
                  franchiseId: string
                  image: string;
                  name: string;
                  description: string;
                  phoneNumber: string;
                  openingTime: string;
                  closingTime: string;
                }) => (
                  <Card
                    key={outlet.id}
                    className="w-64 relative bg-transparent/5 backdrop-blur-sm p-1 rounded-lg shadow-lg hover:bg-white/50 max-h-fit"
                  >
                    <CardHeader>
                      <div>
                        <Image
                          className="w-full rounded-lg"
                          width={200}
                          height={200}
                          src={outlet.image}
                          alt={outlet.name}
                        />
                      </div>
                      <CardTitle>{outlet.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p>{outlet.description}</p>
                      <br />
                      <p className="whitespace-nowrap">
                        Phone No. : {outlet.phoneNumber}
                      </p>
                    </CardContent>
                    <CardDescription>
                      <div className="gap-5 flex text-black px-5 ">
                        <div className="bg-white/50 rounded-lg">
                          <p className="font-bold whitespace-nowrap">
                            Opening Time
                          </p>
                          <p className="text-center text-black">
                            {outlet.openingTime}
                          </p>
                        </div>
                        <div className="bg-white/50 rounded-lg">
                          <p className="font-bold whitespace-nowrap">
                            Closing Time
                          </p>
                          <p className="text-center text-black">
                            {outlet.closingTime}
                          </p>
                        </div>
                      </div>
                    </CardDescription>
                    <CardFooter className="flex justify-between">
                      <div>
                        <div className="gap-5 z-10 flex">
                          <div className="z-10">
                            <Update
                              outletId={outlet.id}
                              outlet={{
                                franchiseId: outlet.franchiseId,
                                name: outlet.name,
                                image: outlet.image,
                                description: outlet.description,
                                phoneNumber: outlet.phoneNumber,
                                openingTime: outlet.openingTime,
                                closingTime: outlet.closingTime,
                              }}
                            />
                          </div>
                          <div className="z-10">
                            <Delete outletId={outlet.id} url={outlet.image} />
                          </div>
                        </div>
                      </div>
                    </CardFooter>
                    <Link
                      href={`/admin/${outlet.franchiseId}/outlet/o/${outlet.id}`}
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

export default OutletPage;
