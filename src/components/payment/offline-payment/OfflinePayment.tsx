"use client";

import { useState } from "react";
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
import { Loader2, ReceiptIndianRupee, Check } from "lucide-react";
import Link from "next/link";
import useCartStore from "@/components/cart/CartContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { addToCart } from "@/feature/userOrder/hooks/addTocart";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { client } from "@/rpc";

const api = client.api.main.token[":outletId"].$post;

export default function OfflinePaymentPage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { cart, clearOutletCart } = useCartStore();

  const outletId = Array.isArray(params.outletId)
    ? params.outletId[0]
    : params.outletId || "defaultOutletId";

  const existingOrderId =
    typeof window !== "undefined" ? localStorage.getItem("orderId") : null;

  const cartItems = cart[outletId] || [];

  const menuItems = cartItems.map((item) => ({
    name: item.name,
    image: item.image || "",
    price: item.price,
    outletId,
    menuId: item.id,
    quantity: item.quantity,
    ordersId: existingOrderId || "11",
  }));

  useQuery<{ token: string }, Error, { token: string }, [string, string]>({
    queryKey: ["token", outletId],
    queryFn: async () => {
      const result = await addToCart(menuItems);

      toast.success(result.message);
      clearOutletCart(outletId);

      const res = await api({ param: { outletId } });
      const data = await res.json();
      setToken(data.message);
      setLoading(false);
      queryClient.invalidateQueries({ queryKey: ["token"] });

      return new Promise<{ token: string }>((resolve) => {
        setTimeout(() => {
          resolve({ token: data.message });
        }, 2000);
      });
    },
    enabled: !!outletId && cartItems.length > 0,
    refetchOnWindowFocus: false,
  });

  return (
    <div className="relative bg-[url('/images/banner.jpg')] bg-fixed bg-cover bg-center min-h-screen overflow-hidden px-4 py-12 flex items-center justify-center">
      <motion.div
        className="absolute w-full h-screen rounded-xl backdrop-blur-md bg-white/10 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      <div className="relative z-10 w-full max-w-md">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Order Confirmed</CardTitle>
            <CardDescription>
              Pay at the counter with this token
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            {loading ? (
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
                <p className="text-lg">Generating your token...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-6 text-center">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                  <Check className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-gray-500 mb-6">
                  Please show this token at the counter to complete your payment
                  and collect your order
                </p>
                <div className="bg-gray-100 p-6 rounded-lg w-full max-w-xs">
                  <div className="flex items-center justify-center mb-2">
                    <ReceiptIndianRupee className="h-5 w-5 mr-2 text-gray-700" />
                    <span className="text-sm font-medium text-gray-700">
                      Your Token
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-center text-blue-600">
                    {token}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-3">
            <Link
              href={`/home/${params.franchiseId}/${outletId}/menu`}
              className="w-full"
            >
              <Button variant="outline" className="w-full">
                Return to Store
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
