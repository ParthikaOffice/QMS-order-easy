"use client";

import Link from "next/link";
import { toast } from "sonner";
import { client } from "@/rpc";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import useCartStore from "@/components/cart/CartContext";
import { CheckCircle, ReceiptIndianRupee, Loader2 } from "lucide-react";
import { addToCart } from "@/feature/userOrder/hooks/addTocart";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { motion } from "framer-motion"

const api = client.api.main.token[":outletId"].$post;

type item = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

export default function PaymentSuccessPage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  const { cart, clearOutletCart } = useCartStore();
  const outletId = Array.isArray(params.outletId)
    ? params.outletId[0]
    : params.outletId || "defaultOutletId";

  const existingOrderId = localStorage.getItem("orderId");

  useEffect(() => {
    setIsMounted(true);
    const cartItems = cart[outletId] || [];

    const fetchToken = async () => {
      try {
        const menuItems = cartItems.map((item) => ({
          name: item.name,
          image: item.image || "",
          price: item.price,
          outletId: outletId,
          menuId: item.id,
          quantity: item.quantity,
          ordersId: existingOrderId || "11",
        }));

        const query = await addToCart(menuItems);
        const result: { orderId?: string; message: string } = await query;

        if (result.orderId) {
          localStorage.setItem("orderId", result.orderId);
        }

        toast.success(result.message);

        const res = await api({ param: { outletId: outletId } });
        const data = await res.json();

        setTimeout(() => {
          setToken(data.message);
          setLoading(false);
        }, 2000);

        clearOutletCart(outletId);
        queryClient.invalidateQueries({ queryKey: ["token"] });
      } catch (error) {
        console.error("Error fetching token:", error);
        setLoading(false);
      }
    };

    fetchToken();
  }, [outletId, clearOutletCart, queryClient, existingOrderId, cart]);

  if (!isMounted) return null;

  const cartItems = cart[outletId] || [];
  const total: number = cartItems.reduce(
    (sum: number, item: item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="relative bg-[url('/images/banner.jpg')] bg-fixed bg-cover bg-center min-h-screen overflow-hidden px-4 py-12">
      {/* Blur Overlay */}
      <motion.div
        className="absolute w-full w-scren h-screen rounded-xl backdrop-blur-md bg-white/10 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      <div className="absolute inset-0 backdrop-blur-sm z-0" />

      <div className="relative z-10 bg-background rounded-lg p-4 max-w-md mx-auto text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle className="h-16 w-16 text-green-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
        <p className="mb-6">
          Your payment of ₹{total.toFixed(2)} has been successfully processed.
        </p>

        <Card className="mb-6">
          <CardHeader className="pb-2">
            <h2 className="font-medium text-center">Order Details</h2>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between mb-1">
              <span className="text-gray-600">Order ID:</span>
              <span>MOCK-{Math.floor(Math.random() * 1000000)}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-600">Date:</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method:</span>
              <span>Online Payment</span>
            </div>
          </CardContent>
        </Card>

        <div className="bg-white p-6 rounded-lg mb-6 shadow">
          <div className="flex items-center justify-center mb-2">
            <ReceiptIndianRupee className="h-5 w-5 mr-2 text-gray-700" />
            <span className="text-sm font-medium text-gray-700">
              Your Token Number
            </span>
          </div>
          {loading ? (
            <div className="flex flex-col items-center space-y-2">
              <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
              <p>Generating your token...</p>
            </div>
          ) : (
            <div className="text-3xl font-bold text-center text-blue-600">
              {token}
            </div>
          )}
          <p className="text-sm text-gray-500 mt-2">
            Please show this token to the receptionist to collect your order
          </p>
        </div>

        <div className="space-y-3">
          {/* <Button
            className="w-full"
            disabled={loading}
            onClick={() => window.print()}
          >
            Print Token
          </Button> */}
          <Link href={`/home/${params.franchiseId}/${outletId}/menu`}>
            <Button variant="outline" className="w-full">
              Return to Store
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
