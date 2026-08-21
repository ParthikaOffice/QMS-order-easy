// // "use client";
// // import { Button } from "@/components/ui/button";
// // import {
// //   Dialog,
// //   DialogContent,
// //   DialogDescription,
// //   DialogHeader,
// //   DialogTitle,
// //   DialogTrigger,
// // } from "@/components/ui/dialog";
// // import { useGetFranchiseHistory } from "@/feature/admin/franchise/hooks/useGetFranchiseHistory";
// // import { useState } from "react";

// // interface FranchiseIdProps {
// //   franchiseId: string;
// // }

// // const FranchiseHistory = ({ franchiseId }: FranchiseIdProps) => {
// //   const [isOpen, setIsOpen] = useState(false);
// //   const {
// //     data: history,
// //     isLoading,
// //     error,
// //   } = useGetFranchiseHistory(franchiseId);
// //   return (
// //     <div>
// //       <Dialog open={isOpen} onOpenChange={setIsOpen}>
// //         <DialogTrigger
// //           className="hover:bg-transparent mt-4 mr-3 hover:size-lg"
// //           asChild
// //         >
// //           <Button
// //             className="bg-white/50 w-24 rounded-lg shadow-lg"
// //             variant="outline"
// //           >
// //             History
// //           </Button>
// //         </DialogTrigger>
// //         <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] p-4 rounded-lg">
// //           <DialogHeader>
// //             <DialogTitle>Franchise History</DialogTitle>
// //             <DialogDescription className="text-lg text-gray-700">
// //               Below is the history of updates for this franchise:
// //             </DialogDescription>
// //           </DialogHeader>
// //           <div className="max-h-60 overflow-y-auto p-2 bg-white/50 rounded-lg">
// //             {isLoading ? (
// //               <p className="text-gray-600">Loading history...</p>
// //             ) : error ? (
// //               <p className="text-red-500">Failed to load history.</p>
// //             ) : history && Array.isArray(history) && history.length > 0 ? (
// //               <ul className="space-y-2">
// //                 {history.map((item, index) => (
// //                   <li key={index} className="border-b p-2 text-gray-800">
// //                     <strong>ID:</strong> {item} <br />
// //                     <strong>Name:</strong> {item.name}
// //                   </li>
// //                 ))}
// //               </ul>
// //             ) : (
// //               <p className="text-gray-600">No history available.</p>
// //             )}
// //           </div>
// //           <Button onClick={() => setIsOpen(false)} className="mt-4">
// //             Close
// //           </Button>
// //         </DialogContent>
// //       </Dialog>
// //     </div>
// //   );
// // };

// // export default FranchiseHistory;
// "use client"

// import { Button } from "@/components/ui/button"
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog"
// import { useGetFranchiseHistory } from "@/feature/admin/franchise/hooks/useGetFranchiseHistory"
// import { useState } from "react"

// interface FranchiseIdProps {
//   franchiseId: string
// }

// // Define proper types for history items


// const FranchiseHistory = ({ franchiseId }: FranchiseIdProps) => {
//   const [isOpen, setIsOpen] = useState(false)
//   const { data: history, isLoading, error } = useGetFranchiseHistory(franchiseId)

//   // Helper function to determine if history is an array of items
//   const isHistoryArray = (data: unknown) => {
//     return Array.isArray(data)
//   }

//   // Helper function to determine if history is an error message

//   return (
//     <div>
//       <Dialog open={isOpen} onOpenChange={setIsOpen}>
//         <DialogTrigger className="hover:bg-transparent mt-4 mr-3 hover:size-lg" asChild>
//           <Button className="bg-white/50 w-24 rounded-lg shadow-lg" variant="outline">
//             History
//           </Button>
//         </DialogTrigger>
//         <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] p-4 rounded-lg">
//           <DialogHeader>
//             <DialogTitle>Franchise History</DialogTitle>
//             <DialogDescription className="text-lg text-gray-700">
//               Below is the history of updates for this franchise:
//             </DialogDescription>
//           </DialogHeader>
//           <div className="max-h-60 overflow-y-auto p-2 bg-white/50 rounded-lg">
//             {isLoading ? (
//               <p className="text-gray-600">Loading history...</p>
//             ) : error ? (
//               <p className="text-red-500">Failed to load history.</p>
//             ) : isHistoryArray(history) && history.length > 0 ? (
//               <ul className="space-y-2">
//                 {history.map((item, index) => (
//                   <li key={index} className="border-b p-2 text-gray-800">
//                     {item.id && (
//                       <div>
//                         <strong>ID:</strong> {item.id}
//                       </div>
//                     )}
//                     {item.name && (
//                       <div>
//                         <strong>Name:</strong> {item.name}
//                       </div>
//                     )}
//                     {item.lastAllortedAt && (
//                       <div>
//                         <strong>Name:</strong> {item.lastAllortedAt}
//                       </div>
//                     )}
//                     {/* Display other properties if they exist */}
//                     {Object.entries(item)
//                       .filter(([key]) => key !== "id" && key !== "name")
//                       .map(([key, value]) => (
//                         <div key={key}>
//                           <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong>{" "}
//                           {typeof value === "object" ? JSON.stringify(value) : String(value)}
//                         </div>
//                       ))}
//                   </li>
//                 ))}
//               </ul>
//             ) : (
//               <p className="text-gray-600">No history available.</p>
//             )}
//           </div>
//           <Button onClick={() => setIsOpen(false)} className="mt-4">
//             Close
//           </Button>
//         </DialogContent>
//       </Dialog>
//     </div>
//   )
// }

// export default FranchiseHistory

"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useGetFranchiseHistory } from "@/feature/admin/franchise/hooks/useGetFranchiseHistory"
import { useState } from "react"
import { Calendar, Clock, Building, History } from "lucide-react"
import { motion } from "framer-motion"
import { format } from "date-fns"

interface FranchiseIdProps {
  franchiseId: string
}

const FranchiseHistory = ({ franchiseId }: FranchiseIdProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const { data: history, isLoading, error } = useGetFranchiseHistory(franchiseId)

  // Helper function to determine if history is an array of items
  const isHistoryArray = (
    data: unknown,
  ): data is Array<{
    name: string
    franchiseId: string
    id: string
    lastAllortedAt: string
  }> => {
    return Array.isArray(data)
  }

  // Format date for better display
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy • h:mm a")
    } catch (e) {
      console.log(e)
      return dateString
    }
  }

  // Replace the container and item variables with animationVariants
  const animationVariants = {
    container: {
      hidden: { opacity: 0 },
      show: {
        opacity: 1,
        transition: {
          staggerChildren: 0.1,
        },
      },
    },
    item: {
      hidden: { y: 20, opacity: 0 },
      show: { y: 0, opacity: 1 },
    },
  }

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger className="hover:bg-transparent mt-4 mr-3" asChild>
          <Button
            // className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white w-28 rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl flex items-center gap-2"
            className="hover:bg-transparent mt-4 mr-3 bg-white/50 text-black hover:size-lg"
            variant="outline"
          >
            <History className="size-4" />
            History
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] p-6 rounded-xl max-w-md border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
              <History className="size-5" />
              Franchise History
            </DialogTitle>
            <DialogDescription className="text-lg text-white/90">Recent updates for this franchise</DialogDescription>
          </DialogHeader>

          <div className="max-h-[400px] overflow-y-auto p-2 bg-white/10 backdrop-blur-sm rounded-xl mt-2">
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
              </div>
            ) : error ? (
              <div className="bg-red-500/20 p-4 rounded-lg text-white">
                <p className="font-medium">Failed to load history.</p>
              </div>
            ) : isHistoryArray(history) && history.length > 0 ? (
              // Then update the motion.ul component to use the correct variants
              <motion.ul
                className="space-y-3 p-2"
                variants={animationVariants.container}
                initial="hidden"
                animate="show"
              >
                {history.map((historyItem, index) => (
                  <motion.li
                    key={index}
                    className="bg-white/20 backdrop-blur-md rounded-lg p-4 shadow-lg hover:bg-white/30 transition-all duration-300"
                    variants={animationVariants.item}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-white">
                        <Building className="size-5 text-white/70" />
                        <span className="font-semibold text-lg">{historyItem.name}</span>
                      </div>

                      <div className="flex items-center gap-2 text-white/80 text-sm">
                        <Clock className="size-4 text-white/60" />
                        <span>{formatDate(historyItem.lastAllortedAt)}</span>
                      </div>

                      <div className="flex items-center gap-2 text-white/80 text-sm mt-1 bg-black/10 p-2 rounded-md">
                        <span className="text-white/60">ID:</span>
                        <span className="font-mono">{historyItem.franchiseId}</span>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-white/80">
                <Calendar className="size-10 mb-2 text-white/50" />
                <p>No history available</p>
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <Button onClick={() => setIsOpen(false)} className="bg-white/20 hover:bg-white/30 text-white border-0">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default FranchiseHistory

