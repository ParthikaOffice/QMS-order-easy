// "use client"

// import { useEffect, useState } from "react"
// import { useParams, useRouter } from "next/navigation"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
// import { CreditCard, Smartphone, Globe } from "lucide-react"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import useCartStore from "@/components/cart/CartContext"

// type item = {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
//   image?: string;
// };

// export default function PaymentPage() {
//   const router = useRouter()
//   const { cart } = useCartStore();
//   const params = useParams();
//   const [loading, setLoading] = useState(false)
//     const [isMounted, setIsMounted] = useState(false);
//   const outletId = Array.isArray(params.outletId)
//     ? params.outletId[0]
//     : params.outletId || "defaultOutletId"; // Replace with dynamic outletId if available

//       useEffect(() => {
//         setIsMounted(true);
//       }, []);
    
//       if (!isMounted) return null;
    
//       const cartItems = cart[outletId] || [];
//       const total: number = cartItems.reduce(
//         (sum: number, item: item) => sum + item.price * item.quantity,
//         0
//       );

//   const handlePayment = () => {
//     setLoading(true)
//     // Simulate payment processing
//     setTimeout(() => {
//       router.push(`/home/${params.franchiseId}/${params.outletId}/payment/paymentsuccess`)
//     }, 2000)
//   }

//   return (
//     <div className=" relative bg-[url('/images/banner.jpg')]  bg-fixed bg-cover bg-center min-h-screen overflow-hidden inset-0 bg-black/50 flex items-center justify-center p-4">
//       <Card className="w-full max-w-md">
//         <CardHeader className="bg-blue-600 text-white rounded-t-lg">
//           <div className="flex justify-between items-center">
//             <CardTitle>Razorpay</CardTitle>
//             <span className="text-sm">₹{total.toFixed(2)}</span>
//           </div>
//           <CardDescription className="text-white/80">Premium Subscription - Demo Store</CardDescription>
//         </CardHeader>
//         <CardContent className="pt-6">
//           <Tabs defaultValue="card">
//             <TabsList className="grid grid-cols-3 mb-4">
//               <TabsTrigger value="card">Card</TabsTrigger>
//               <TabsTrigger value="upi">UPI</TabsTrigger>
//               <TabsTrigger value="netbanking">Netbanking</TabsTrigger>
//             </TabsList>

//             <TabsContent value="card" className="space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="cardNumber">Card Number</Label>
//                 <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
//               </div>
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="expiry">Expiry (MM/YY)</Label>
//                   <Input id="expiry" placeholder="MM/YY" />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="cvv">CVV</Label>
//                   <Input id="cvv" placeholder="123" type="password" />
//                 </div>
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="name">Name on Card</Label>
//                 <Input id="name" placeholder="John Doe" />
//               </div>
//             </TabsContent>

//             <TabsContent value="upi" className="space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="upiId">UPI ID</Label>
//                 <Input id="upiId" placeholder="yourname@upi" />
//               </div>
//               <div className="flex items-center justify-center space-x-4 py-4">
//                 <div className="flex flex-col items-center">
//                   <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
//                     <Smartphone className="h-6 w-6 text-gray-600" />
//                   </div>
//                   <span className="text-xs">PhonePe</span>
//                 </div>
//                 <div className="flex flex-col items-center">
//                   <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
//                     <Globe className="h-6 w-6 text-gray-600" />
//                   </div>
//                   <span className="text-xs">GPay</span>
//                 </div>
//                 <div className="flex flex-col items-center">
//                   <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
//                     <CreditCard className="h-6 w-6 text-gray-600" />
//                   </div>
//                   <span className="text-xs">Paytm</span>
//                 </div>
//               </div>
//             </TabsContent>

//             <TabsContent value="netbanking" className="space-y-4">
//               <RadioGroup defaultValue="sbi">
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="sbi" id="sbi" />
//                   <Label htmlFor="sbi">State Bank of India</Label>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="hdfc" id="hdfc" />
//                   <Label htmlFor="hdfc">HDFC Bank</Label>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="icici" id="icici" />
//                   <Label htmlFor="icici">ICICI Bank</Label>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="axis" id="axis" />
//                   <Label htmlFor="axis">Axis Bank</Label>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <RadioGroupItem value="other" id="other" />
//                   <Label htmlFor="other">Other Banks</Label>
//                 </div>
//               </RadioGroup>
//             </TabsContent>
//           </Tabs>
//         </CardContent>
//         <CardFooter className="flex flex-col space-y-4">
//           <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handlePayment} disabled={loading}>
//             {loading ? "Processing..." : `${total.toFixed(2)}`}
//           </Button>
//           <div className="text-xs text-center text-gray-500">
//             <p>This is a mock payment page for development purposes only.</p>
//             <p>No actual payments will be processed.</p>
//           </div>
//         </CardFooter>
//       </Card>
//     </div>
//   )
// }
"use client";

import { useEffect, useState } from "react";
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
import { motion } from "framer-motion"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, Smartphone, Globe } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useCartStore from "@/components/cart/CartContext";

type item = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

export default function PaymentPage() {
  const router = useRouter();
  const { cart } = useCartStore();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const outletId = Array.isArray(params.outletId)
    ? params.outletId[0]
    : params.outletId || "defaultOutletId";

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const cartItems = cart[outletId] || [];
  const total: number = cartItems.reduce(
    (sum: number, item: item) => sum + item.price * item.quantity,
    0
  );

  const handlePayment = () => {
    setLoading(true);
    setTimeout(() => {
      router.push(
        `/home/${params.franchiseId}/${params.outletId}/payment/paymentsuccess`
      );
    }, 2000);
  };

  return (
    <div className="relative bg-[url('/images/banner.jpg')] bg-fixed bg-cover bg-center min-h-screen overflow-hidden inset-0 flex items-center justify-center p-4">
            <motion.div
        className="absolute w-full w-scren h-screen rounded-xl backdrop-blur-md bg-white/10 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      <div className="backdrop-blur-md rounded-xl p-1">
        <Card className="w-full max-w-md">
          <CardHeader className="bg-blue-600 text-white rounded-t-lg">
            <div className="flex justify-between items-center">
              <CardTitle>Razorpay</CardTitle>
              <span className="text-sm">₹{total.toFixed(2)}</span>
            </div>
            <CardDescription className="text-white/80">
              Premium Subscription - Demo Store
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs defaultValue="card">
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger value="card">Card</TabsTrigger>
                <TabsTrigger value="upi">UPI</TabsTrigger>
                <TabsTrigger value="netbanking">Netbanking</TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry (MM/YY)</Label>
                    <Input id="expiry" placeholder="MM/YY" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input id="cvv" placeholder="123" type="password" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Name on Card</Label>
                  <Input id="name" placeholder="John Doe" />
                </div>
              </TabsContent>

              <TabsContent value="upi" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input id="upiId" placeholder="yourname@upi" />
                </div>
                <div className="flex items-center justify-center space-x-4 py-4">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                      <Smartphone className="h-6 w-6 text-gray-600" />
                    </div>
                    <span className="text-xs">PhonePe</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                      <Globe className="h-6 w-6 text-gray-600" />
                    </div>
                    <span className="text-xs">GPay</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                      <CreditCard className="h-6 w-6 text-gray-600" />
                    </div>
                    <span className="text-xs">Paytm</span>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="netbanking" className="space-y-4">
                <RadioGroup defaultValue="sbi">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sbi" id="sbi" />
                    <Label htmlFor="sbi">State Bank of India</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="hdfc" id="hdfc" />
                    <Label htmlFor="hdfc">HDFC Bank</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="icici" id="icici" />
                    <Label htmlFor="icici">ICICI Bank</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="axis" id="axis" />
                    <Label htmlFor="axis">Axis Bank</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="other" id="other" />
                    <Label htmlFor="other">Other Banks</Label>
                  </div>
                </RadioGroup>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? "Processing..." : `${total.toFixed(2)}`}
            </Button>
            <div className="text-xs text-center text-gray-500">
              <p>This is a mock payment page for development purposes only.</p>
              <p>No actual payments will be processed.</p>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
