"use client";
import useCartStore from "@/components/cart/CartContext";
import { Button } from "@/components/ui/button";
import { useCheckOrderTiming } from "@/feature/checkOrderTiming/hooks/useCheckOrderTime";
import { motion } from "framer-motion";
import { ChevronRight, Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
// import { client } from "@/rpc";
// import { toast } from "sonner";
// import { useQueryClient } from "@tanstack/react-query";
// import { addToCart } from "@/feature/userOrder/hooks/addTocart";

// const api = client.api.main.token[":outletId"].$post;

type item = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

const Cart = () => {
  const router = useRouter();
  const params = useParams();
  const orderTime = useCheckOrderTiming;
  const [isMobile, setIsMobile] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showChevron, setShowChevron] = useState(true);
  const { cart, updateQuantity, removeItem } = useCartStore();
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize(); // Check on initial render
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowChevron(false);
    }, 1500);
  
    return () => clearTimeout(timer); // optional cleanup
  }, []);
  
  // const [showScrollIndicator, setShowScrollIndicator] = useState(true);

  // const { cart, updateQuantity, removeItem, clearOutletCart } = useCartStore();
  // const queryClient = useQueryClient();

  const outletId = Array.isArray(params.outletId)
    ? params.outletId[0]
    : params.outletId || "defaultOutletId"; // Replace with dynamic outletId if available

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const cartItems = cart[outletId] || [];
  const total: number = cartItems.reduce(
    (sum: number, item: item) => sum + item.price * item.quantity,
    0
  );

  // const existingOrderId = localStorage.getItem("orderId");

  // Function to handle the checkout button click
  // const handleNavigation = () => {
  //   const targetPath = `/home/${params.franchiseId}/${outletId}/payment`;
  //   navigate(targetPath, { replace: true });
  // };
  const handleCheckout = async () => {
    const res = await orderTime(outletId);
    if (res) {
      toast.error("Sorry, we are closed ❌");
      return;
    }
    router.replace(`/home/${params.franchiseId}/${outletId}/payment`);
    // try {
    //   if (existingOrderId === "11") {
    //     // Runs only if no order is placed
    //     const query = await addToCart(menuItems);
    //     const result: { orderId?: string; message: string } = await query;
    //     if (result.orderId) {
    //       localStorage.setItem("orderId", result.orderId);
    //     }
    //     toast.message(`order id${existingOrderId}`);
    //     toast.success(result.message);

    //     const res = await api({ param: { outletId: outletId } });
    //     const data = await res.json();
    //     setTimeout(() => {
    //       toast.success(data.message);
    //     }, 3000);
    //     clearOutletCart(outletId);
    //     queryClient.invalidateQueries({ queryKey: ["token"] });
    //   } else {
    //     const query = await addToCart(menuItems);
    //     const result: { orderId?: string; message: string } = await query;
    //     if (result.orderId) {
    //       localStorage.setItem("orderId", result.orderId);
    //     }
    //     toast.success(result.message);
    //     const res = await api({ param: { outletId: outletId } });
    //     const data = await res.json();
    //     setTimeout(() => {
    //       toast.success(data.message);
    //     }, 3000);
    //     clearOutletCart(outletId);
    //     queryClient.invalidateQueries({ queryKey: ["token"] });
    //   }
    //   //order statust is true then do'nt delete the order item keep them for history
    // } catch (error) {
    //   toast.error(`An error occurred while processing your request.${error}`);
    //   console.log(error);
    // }
  };

  return (
    <>
      <div>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 w-screen py-12 px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-6 rounded-3xl shadow-2xl">
            <h2 className="text-4xl font-extrabold mb-8 text-gray-900 text-center bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
              🛒 Your Cart
            </h2>

            {cartItems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-xl mb-4">
                  Your cart is empty 😢
                </p>
                <p className="text-gray-400">
                  Add some delicious items to get started!
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <div className="min-w-[600px]">
                    <div className="grid grid-cols-4 gap-4 mb-4 px-4 py-2 bg-gray-50 rounded-xl">
                      <div className="font-semibold text-gray-700">Item</div>
                      <div className="font-semibold text-gray-700 text-center">
                        Price
                      </div>
                      <div className="font-semibold text-gray-700 text-center">
                        Quantity
                      </div>
                      <div className="font-semibold text-gray-700 text-center">
                        Action
                      </div>
                    </div>

                    {cartItems.map((item: item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-4 gap-4 items-center p-4 mb-4 bg-gradient-to-r from-blue-50 to-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex w-fit items-center gap-4">
                          <div className="w-[80px] h-[80px] relative overflow-hidden rounded-lg">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              fill
                              className="object-cover w-[20px] h-[20px] "
                            />
                          </div>
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {item.name}
                          </h3>
                        </div>

                        <div className="text-gray-700 flex justify-center text-lg items-center text-center font-medium">
                          ₹{item.price.toFixed(2)}
                          {isMobile && showChevron &&(
                            <motion.div
                              className="cursor-pointer"
                              initial={{ opacity: 0, x: 10 }}
                              animate={{ opacity: 1, x: [0, 10, 0] }}
                              exit={{ opacity: 0, x:0 }}
                              transition={{
                                opacity: { duration: 0.3 },
                                x: {
                                  repeat: Infinity,
                                  repeatType: "loop",
                                  duration: 1,
                                  ease: "easeInOut",
                                },
                              }}
                            >
                              <ChevronRight className="w-10 h-10 text-black/80" />
                            </motion.div>
                          )}
                        </div>

                        <div className="flex items-center justify-center gap-3">
                          <Button
                            className="bg-transparent text-blue-600 hover:bg-transparent hover:shadow-lg rounded-full p-2"
                            onClick={() =>
                              updateQuantity(
                                outletId,
                                item.id,
                                Math.max(1, item.quantity - 1)
                              )
                            }
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="flex items-center text-lg font-semibold min-w-[2rem] justify-center">
                            {item.quantity}
                          </span>
                          <Button
                            className="bg-transparent text-blue-600 hover:bg-transparent hover:shadow-lg rounded-full p-2"
                            onClick={() =>
                              updateQuantity(
                                outletId,
                                item.id,
                                item.quantity + 1
                              )
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex justify-center bg-transparent">
                          <Button
                            className=" text-red-600 rounded-full p-2 bg-transparent hover:shadow-lg hover:bg-transparent"
                            onClick={() => removeItem(outletId, item.id)}
                          >
                            ❌
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-white rounded-2xl shadow-md">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-xl font-semibold text-gray-700">
                      Total Amount:
                    </span>
                    <span className="text-3xl font-bold text-blue-600">
                      ₹{total.toFixed(2)}
                    </span>
                  </div>

                  <Button
                    onClick={handleCheckout}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold py-4 rounded-xl shadow-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    Proceed to Checkout 🛍️
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
