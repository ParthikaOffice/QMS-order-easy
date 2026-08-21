"use client";

import React from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useGetmenu } from "@/feature/admin/outlet/hooks/useGetMenu";
import LoadingScreen from "@/components/loadingScreen/LoadingScreen";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import UpdateMenu from "./UpdateMenu";
import DeleteMenu from "./DeleteMenu";
import AddMenuItemButton from "./AddMenuItemButton";
import ReceptionistToken from "../TokenNotification/ReceptionistToken";
import Description from "./Discription";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "../ui/button";

//using TanStack Query

interface AddMenuItemButtonProps {
  outletId: string;
}

const AdminMenu = ({ outletId }: AddMenuItemButtonProps) => {
  const { data: menu, isLoading } = useGetmenu(outletId);
  const params = useParams();

  return (
    <div className="min-h-screen w-full bg-blue-200 bg-cover bg-center bg-fixed justify-items-center">
      <div className="flex justify-center">
        <ReceptionistToken outletId={outletId} />
        <AddMenuItemButton outletId={outletId} />
        <Link href={`/admin/${params.franchiseId}/outlet/o/${outletId}/history`} className="mt-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className="right-0 bg-white/50 rounded-lg shadow-lg w-40"
                  variant="outline"
                >
                  Orders
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Cheack your history</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </Link>
      </div>
      <div className=" flex justify-items-center">
        {/* Scrolling content container */}
        <div className=" grid grid-cols-1 gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 mt-40 justify-items-center p-4 h-[75%] w-full no-scrollbar">
          {isLoading ? (
            <LoadingScreen />
          ) : !Array.isArray(menu) || menu.length === 0 ? (
            <Alert className="bg-black" variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Note</AlertTitle>
              <AlertDescription>No Item Found</AlertDescription>
            </Alert>
          ) : (
            menu.map(
              (outlet: {
                id: string;
                image: string;
                name: string;
                description: string | null;
                fakePrice: string;
                price: string;
              }) => (
                <Card
                  key={outlet.id}
                  className="w-64 relative bg-transparent/5 backdrop-blur-sm p-4 rounded-lg shadow-lg hover:bg-white/50"
                >
                  <CardHeader>
                    <div className="h-44">
                      <Image
                        className="rounded-lg max-w-full max-h-full"
                        width={200}
                        height={200}
                        src={outlet.image}
                        alt={outlet.name}
                      />
                    </div>
                    <CardTitle>{outlet.name}</CardTitle>
                  </CardHeader>
                  <CardContent className=" justify-between">
                    <div className="flex items-center w-full gap-2">
                      <div className="font-bold">Old price: </div>
                      <div className="relative text-lg font-semibold text-gray-700">
                        <span className="before:absolute font-bold before:left-0 before:top-[45%] before:w-[100%] before:h-[2px] before:bg-black before:content-['']"></span>
                        <div className="">₹{outlet.fakePrice}</div>
                        {/* <span className="after:absolute after:right-0 after:top-1/2 after:w-1/2 after:h-[1px] after:bg-black after:content-['']"></span> */}
                      </div>
                    </div>

                    {/* <p className="relative inline-block text-gray-500 bg-red-500 before:transition-all duration-500 w-full"> */}
                    {/* </p> */}
                    <p className="font-bold">New Price: ₹{outlet.price}</p>
                  </CardContent>
                  <div className="text-center">
                    <Description description={outlet.description || ""} />
                  </div>
                  <CardFooter className="flex justify-between">
                    <div className="gap-5 z-10 flex">
                      <div>
                        <UpdateMenu
                          menuId={outlet.id}
                          data={{
                            outletId: outletId,
                            name: outlet.name,
                            description: outlet.description!, // Add the description property
                            fakePrice: parseFloat(outlet.fakePrice),
                            image: outlet.image,
                            price: parseFloat(outlet.price),
                          }}
                        />
                      </div>
                      <div>
                        <DeleteMenu menuId={outlet.id} url={outlet.image} />
                      </div>
                    </div>
                  </CardFooter>
                </Card>
              )
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMenu;
