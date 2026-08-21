"use client";

import LoadingScreen from "@/components/loadingScreen/LoadingScreen";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useGetToken } from "@/feature/token/hooks/getToken";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import DeleteToken from "./DeleteToken";

interface TokenData {
  id: string;
  name: string;
  token: string;
}

interface TokenNotificationProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const TokenNotification = ({ open, onOpenChange }: TokenNotificationProps) => {
  const { data: token, isLoading, error } = useGetToken();
  const queryClient = useQueryClient();

  const isTokenArray = Array.isArray(token);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  } as const;

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["outletId"] });
  }, [queryClient]);

  return (
    <div>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="bg-gradient-to-r from-blue-100 to-purple-100 w-[400px] sm:w-[540px] bg-white">
          <SheetHeader>
            <SheetTitle className="text-2xl font-bold text-blue-600">
              Token Information
            </SheetTitle>
            <SheetDescription className="text-gray-600">
              Your tokens for all courts are available here.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6">
            <div className="bg-blue-50  p-3 rounded-t-lg border-b border-blue-200">
              <div className="grid grid-cols-3 gap-4 justify-between">
                <p className="text-sm  font-bold text-blue-700">Court Name</p>
                <p className="text-sm text-center font-bold text-blue-700">
                  Token
                </p>
                <p className="text-sm text-right font-bold text-blue-700">
                  Delete
                </p>
              </div>
            </div>
            <AnimatePresence>
              {isLoading ? (
                <LoadingScreen />
              ) : error ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-red-500 mt-4"
                >
                  {error.message}
                </motion.p>
              ) : !isTokenArray ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-red-900 mt-4"
                >
                  No tokens available.
                </motion.p>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-2 mt-2 max-h-[60vh] overflow-y-auto"
                >
                  {token.map((tokenData: TokenData, index: number) => (
                    <motion.div
                      key={index}
                      variants={itemVariants}
                      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                    >
                      <div className="p-4 justify-between grid grid-cols-3 gap-3  items-center">
                        <div>
                          <p className="font-bold text-green-600">
                            {tokenData.name}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-center font-extrabold text-gray-600 truncate">
                            {tokenData.token}
                          </p>
                        </div>
                        <div className="text-sm flex justify-end font-extrabold text-gray-600 truncate -mt-4">
                          <DeleteToken outletId={tokenData.id} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <SheetFooter className="mt-6"></SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default TokenNotification;
