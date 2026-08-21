// "use client"

// import { useState } from "react"
// import { useParams, useRouter } from "next/navigation"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
// import { motion } from "framer-motion"

// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
// import { Label } from "@/components/ui/label"
// import { CreditCard, Wallet } from "lucide-react"

// export default function CheckoutModePage() {
//     const params = useParams();
//   const router = useRouter()
//   const [loading, setLoading] = useState(false)
//   const [paymentMode, setPaymentMode] = useState<string>("online")

//   const handleContinue = () => {
//     setLoading(true)
//     if (paymentMode === "online") {
//       router.push(`/home/${params.franchiseId}/${params.outletId}/payment/onlinepayment`)
//     } else {
//       router.push(`/home/${params.franchiseId}/${params.outletId}/payment/offlinepayment`)
//     }
//   }

//   return (
//     <div className="flex justify-center item-center relative bg-[url('/images/banner.jpg')] h-screen bg-fixed bg-cover bg-center min-h-screen overflow-hidden">
//           <motion.div
//         className="absolute inset-0 backdrop-blur-sm"
//         // style={{ y: backgroundY }} //makes bg-scrolable
//       />
//       <div className="flex justify-center items-center">
//         <Card className="">
//           <CardHeader>
//             <CardTitle>Select Payment Mode</CardTitle>
//             <CardDescription>Choose how you would like to pay</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <RadioGroup value={paymentMode} onValueChange={setPaymentMode} className="grid gap-6">
//               <div className="flex items-center space-x-2">
//                 <RadioGroupItem value="online" id="online" className="peer sr-only" />
//                 <Label
//                   htmlFor="online"
//                   className="flex items-center justify-between w-full p-4 border-2 rounded-md cursor-pointer border-muted bg-popover hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
//                 >
//                   <div className="flex items-center gap-4">
//                     <CreditCard className="h-5 w-5" />
//                     <div>
//                       <p className="font-medium">Online Payment</p>
//                       <p className="text-sm text-muted-foreground">Pay using credit/debit card, UPI, or net banking</p>
//                     </div>
//                   </div>
//                 </Label>
//               </div>

//               <div className="flex items-center space-x-2">
//                 <RadioGroupItem value="offline" id="offline" className="peer sr-only" />
//                 <Label
//                   htmlFor="offline"
//                   className="flex items-center justify-between w-full p-4 border-2 rounded-md cursor-pointer border-muted bg-popover hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
//                 >
//                   <div className="flex items-center gap-4">
//                     <Wallet className="h-5 w-5" />
//                     <div>
//                       <p className="font-medium">Offline Payment</p>
//                       <p className="text-sm text-muted-foreground">Pay at the counter and receive your token</p>
//                     </div>
//                   </div>
//                 </Label>
//               </div>
//             </RadioGroup>
//           </CardContent>
//           <CardFooter>
//             <Button className="w-full" onClick={handleContinue} disabled={loading}>
//               {loading ? "Processing..." : "Continue"}
//             </Button>
//           </CardFooter>
//         </Card>
//       </div>
//     </div>
//   )
// }
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { motion } from "framer-motion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CreditCard, Wallet } from "lucide-react";
import { useCheckOrderTiming } from "@/feature/checkOrderTiming/hooks/useCheckOrderTime";
import { toast } from "sonner";

export default function CheckoutModePage() {
  const params = useParams();
  const router = useRouter();
  const orderTime = useCheckOrderTiming;
  const [loading, setLoading] = useState(false);
  const [paymentMode, setPaymentMode] = useState<string>("online");

  const handleContinue = async() => {
    const outletId = Array.isArray(params.outletId)
    ? params.outletId[0]
    : params.outletId || "defaultOutletId"
    const res = await orderTime(outletId);
    if (res) {
      toast.error("Sorry, we are closed ❌");
      return;
    }
    setLoading(true);
    const path =
      paymentMode === "online"
        ? `/home/${params.franchiseId}/${params.outletId}/payment/onlinepayment`
        : `/home/${params.franchiseId}/${params.outletId}/payment/offlinepayment`;
    router.push(path);
  };

  return (
    <div className="flex items-center justify-center relative bg-[url('/images/banner.jpg')] h-screen bg-cover bg-center bg-fixed overflow-hidden">
      {/* Background Blur Overlay */}
      <motion.div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Centered Card */}
      <motion.div
        className="z-10 w-[90%] max-w-md"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <Card className="rounded-2xl shadow-2xl border bg-white/80 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-xl">Select Payment Mode</CardTitle>
            <CardDescription className="text-muted-foreground">
              Choose how you would like to pay
            </CardDescription>
          </CardHeader>

          <CardContent>
            <RadioGroup
              value={paymentMode}
              onValueChange={setPaymentMode}
              className="grid gap-4"
            >
              {/* Online Option */}
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="online" id="online" className="peer sr-only" />
                <Label
                  htmlFor="online"
                  className="flex items-center justify-between w-full p-4 border-2 rounded-xl cursor-pointer border-muted bg-popover hover:bg-accent/30 transition peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <div className="flex items-center gap-4">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">Online Payment</p>
                      <p className="text-sm text-muted-foreground">
                        Pay using credit/debit card, UPI, or net banking
                      </p>
                    </div>
                  </div>
                </Label>
              </div>

              {/* Offline Option */}
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="offline" id="offline" className="peer sr-only" />
                <Label
                  htmlFor="offline"
                  className="flex items-center justify-between w-full p-4 border-2 rounded-xl cursor-pointer border-muted bg-popover hover:bg-accent/30 transition peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <div className="flex items-center gap-4">
                    <Wallet className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">Offline Payment</p>
                      <p className="text-sm text-muted-foreground">
                        Pay at the counter and receive your token
                      </p>
                    </div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>

          <CardFooter>
            <Button
              className="w-full text-base font-medium tracking-wide"
              onClick={handleContinue}
              disabled={loading}
            >
              {loading ? "Processing..." : "Continue"}
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
