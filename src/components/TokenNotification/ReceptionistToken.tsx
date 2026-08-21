"use client"
import LoadingScreen from "@/components/loadingScreen/LoadingScreen"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import  {useGetReseptionistToken}  from "@/feature/token/hooks/useGetReseptionistToken"
import { useQueryClient } from "@tanstack/react-query"
import { AnimatePresence, motion } from "framer-motion"
import Link from "next/link"
import { ClipboardList } from "lucide-react"
import { useParams } from "next/navigation"


interface TokenData {
  userName: string
  userId: string
  token: string
}
interface AddMenuItemButtonProps {
    outletId: string;
  }
const ReceptionistToken = ({ outletId }: AddMenuItemButtonProps) => {
  const { data: token, isLoading, error } = useGetReseptionistToken(outletId)
  const  queryClient = useQueryClient()
  const params = useParams()
  queryClient.invalidateQueries({queryKey:['outletId',outletId]})

  const isTokenArray = Array.isArray(token)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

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
  } as const

  return (
    <div>
      <Sheet>
        <SheetTrigger className="hover:bg-transparent mt-4 mr-3 hover:size-lg" asChild>
          <Button
            variant="outline"
            className="right-0 bg-white/50 rounded-lg shadow-lg w-40 hover:bg-transparent"
          >
            View Tokens 
          </Button>
        </SheetTrigger>
        <SheetContent className="bg-gradient-to-r from-blue-100 to-purple-100 w-[400px] sm:w-[540px] bg-white">
          <SheetHeader>
            <SheetTitle className="text-2xl font-bold text-blue-600">Token Information</SheetTitle>
            <SheetDescription className="text-gray-600">
              Your tokens for all courts are available here.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6">
            <div className="bg-blue-50 p-3 rounded-t-lg border-b border-blue-200">
              <div className="flex justify-between">
              <p className="text-sm font-bold text-blue-700">Orders</p>
                <p className="text-sm font-bold text-blue-700">Name</p>
                <p className="text-sm font-bold text-blue-700">Token</p>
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
                      <div className="p-4 flex justify-between">
                        <Link href={`/admin/${params.franchiseId}/outlet/o/${outletId}/menu/${tokenData.userId}/cart`}>
                      <ClipboardList />
                        </Link>
                        <p className="font-bold text-green-600">{tokenData.userName}</p>
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-extrabold text-gray-600 truncate">{tokenData.token}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <SheetFooter className="mt-6">
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default ReceptionistToken;

