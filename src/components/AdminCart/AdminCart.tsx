"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useGetOrderItems } from "@/feature/userOrder/hooks/getOrderItems";
import { useChangeBillPaidStatus } from "@/feature/userOrder/hooks/useChangeBillPaidStatus";
import { useUpdateOrderState } from "@/feature/userOrder/hooks/useUpdateOrderState";
import { useQueryClient } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import LoadingScreen from "../loadingScreen/LoadingScreen";
import CancelOrder from "./CacelOrder";

const AdminOrders = () => {
  const { mutate } = useUpdateOrderState();
  const params = useParams();
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState(true);
  const changeBillPaidStatus = useChangeBillPaidStatus();
  const [isOpen, setIsOpen] = useState(false);

  const outletId = Array.isArray(params.outletId)
    ? params.outletId[0]
    : params.outletId || "defaultOutletId";

  const userId = Array.isArray(params.userId)
    ? params.userId[0]
    : params.userId || "defaultUserId";

  const {
    data: cartItemsData = [],
    isLoading,
    isError,
  } = useGetOrderItems(outletId, userId);

  useEffect(() => {
    if (!Array.isArray(cartItemsData) && cartItemsData?.message && messages) {
      toast.success(cartItemsData.message);
      setMessages(false);
    }
  }, [cartItemsData, messages]);

  const cartItems = Array.isArray(cartItemsData) ? cartItemsData : [];
  const orderId = cartItems.length > 0 ? cartItems[0].orderId : null;

  // Check if there are multiple items in the order
  // const hasMultipleItems = cartItems.length > 0

  // Check if all items have the same status (either all PENDING or all PROCESSING)
  const allPending =
    cartItems.length > 0 &&
    cartItems.every((item) => item.orderStatus === "PENDING");
  const allProcessing =
    cartItems.length > 0 &&
    cartItems.every((item) => item.orderStatus === "PROCESSING");
  const paid =
    cartItems.length > 0 &&
    cartItems.every((item) => item.billStatus === "PAID");
  const unpaid =
    cartItems.length > 0 &&
    cartItems.every((item) => item.billStatus === "UNPAID");
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const changeBillStatus = async (orderId: string) => {
    try {
      await changeBillPaidStatus.mutateAsync(orderId);
      setIsOpen(false);
    } catch (error) {
      toast.error(`${error}`);
    }
  };

  const handleAcceptOrder = useCallback(
    async (ordersId: string) => {
      if (!ordersId) return;

      mutate(ordersId, {
        onSuccess: (data) => {
          toast.success(data.message);
          queryClient.invalidateQueries({
            queryKey: ["cart_outlet_id", outletId],
          });
          queryClient.invalidateQueries({
            queryKey: ["history"],
          });
        },
        onError: (error) => {
          toast.error(`Error : ${error}`);
        },
      });
    },
    [mutate, queryClient, outletId]
  );

  const handleCompleteOrder = useCallback(
    async (ordersId: string) => {
      if (!ordersId) return;

      mutate(ordersId, {
        onSuccess: (data) => {
          toast.success(data.message);
          queryClient.invalidateQueries({
            queryKey: ["cart_outlet_id", outletId],
          });
          queryClient.invalidateQueries({
            queryKey: ["history"],
          });
        },
        onError: (error) => {
          toast.error(`Error : ${error}`);
        },
      });
    },
    [mutate, queryClient, outletId]
  );

  const handlePrintBill = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const currentDate = new Date().toLocaleString();
    const orderNumber = orderId?.slice(-6) || "N/A";

    const billContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Order Bill</title>
          <style>
            body {
              font-family: 'Arial', sans-serif;
              padding: 20px;
              max-width: 400px;
              margin: 0 auto;
            }
            .bill-header {
              text-align: center;
              border-bottom: 2px dashed #000;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            .bill-title {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .bill-info {
              font-size: 14px;
              color: #666;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            .items-table th, .items-table td {
              padding: 8px;
              text-align: left;
              border-bottom: 1px solid #ddd;
            }
            .total-section {
              border-top: 2px dashed #000;
              padding-top: 10px;
              margin-top: 20px;
              text-align: right;
            }
            .total-amount {
              font-size: 20px;
              font-weight: bold;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body {
                padding: 0;
              }
              .no-print {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="bill-header">
            <div class="bill-title">Order Easy</div>
            <div class="bill-info">Order Bill</div>
            <div class="bill-info">Order #: ${orderNumber}</div>
            <div class="bill-info">Date: ${currentDate}</div>
          </div>
          
          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${cartItems
                .map(
                  (item) => `
                <tr>
                  <td>${item.name}</td>
                  <td>${Math.round(Number(item.quantity))}</td>
                  <td>₹${Number(item.price).toFixed(2)}</td>
                  <td>₹${(Number(item.price) * Number(item.quantity)).toFixed(
                    2
                  )}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
          
          <div class="total-section">
            <div class="total-amount">Total Amount: ₹${totalAmount.toFixed(
              2
            )}</div>
          </div>
          
          <div class="footer">
            <p>Thank you for your order!</p>
            <p>Please visit again</p>
          </div>

          <div class="no-print" style="text-align: center; margin-top: 20px;">
            <button onclick="window.print()" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">
              Print Bill
            </button>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(billContent);
    printWindow.document.close();
  };

  return (
    <div className="w-full py-12 p-5 justify-center">
      {isError && <p>Failed to load orders.</p>}
      <div className="bg-blue-300 p-2 rounded-2xl shadow-2xl w-full flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-3">
          <h2 className="text-3xl font-extrabold mt-5 text-gray-900 text-center">
            📦 User Orders
          </h2>
          <div className="flex">
            {allProcessing && (
              <Button
                onClick={handlePrintBill}
                className="mt-4 mr-3 hover:size-lg bg-white/50 rounded-lg shadow-lg w-auto text-black hover:bg-transparent border"
              >
                <Printer className="h-4 w-4" />
                Print Bill
              </Button>
            )}
            {orderId && <CancelOrder outletId={outletId} orderId={orderId} />}
          </div>
        </div>

        {/* Order action button for multiple items */}

        <div className="flex gap-4">
          {(allPending || allProcessing) && (
            <div className="w-full flex justify-center mb-4">
              {unpaid && (
                <Button
                  onClick={() => setIsOpen(true)}
                  className="bg-red-600 rounded-lg text-white hover:bg-red-500"
                >
                  Unpaid
                </Button>
              )}
              {paid && (
                <Button className="bg-green-500 text-white rounded-lg hover:bg-green-600 transition">
                  Paid
                </Button>
              )}
            </div>
          )}
          {(allPending || allProcessing) && (
            <div className="w-full flex justify-center mb-4">
              {allPending && (
                <Button
                  onClick={() => handleAcceptOrder(orderId!)}
                  className="bg-green-600 text-white hover:bg-green-700 transition"
                >
                  ✅ Accept Orders
                </Button>
              )}
              {allProcessing && (
                <Button
                  onClick={() => handleCompleteOrder(orderId!)}
                  className="bg-gray-500 text-white hover:bg-gray-600 transition"
                >
                  ✅ Complete Orders
                </Button>
              )}
            </div>
          )}
        </div>

        <h2 className="w-full container grid grid-cols-1 md:grid-cols-3 justify items-center justify-between bg-blue-200 p-4 rounded-xl mb-4 shadow-md">
          <p className="text-center">Item Name</p>
          <p className="text-center">Price</p>
          <p className="text-center">Quantity</p>
        </h2>
        {isLoading && <LoadingScreen />}
        {cartItems.map((item) => (
          <>
            <div
              key={item.id}
              className="w-full container grid grid-cols-1 md:grid-cols-3 items-center justify-between bg-blue-200 p-4 rounded-xl mb-4 shadow-md"
            >
              <div className="flex items-center gap-4">
                <Image
                  src={item.image || "/placeholder.svg"}
                  alt={item.name}
                  width={60}
                  height={60}
                  className="rounded-md"
                />
                <h3 className="font-semibold text-gray-900 text-lg">
                  {item.name}
                </h3>
              </div>

              <div className="text-gray-600 text-lg text-center">
                ₹{Number(item.price).toFixed(2)}
              </div>

              <div className="text-lg font-semibold text-center">
                {Math.round(Number(item.quantity))}
              </div>
            </div>
          </>
        ))}
        <div className="w-full container flex items-center justify-center bg-blue-200 p-4 rounded-xl mb-4 shadow-md gap-2">
          <span className="font-semibold text-xl w-fit">Total Price :</span>
          <span className="font-semibold text-xl w-fit">₹{totalPrice}</span>
        </div>
      </div>
      <div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger
            className="hover:bg-transparent mt-4 mr-3 hover:size-lg"
            asChild
          ></DialogTrigger>
          <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]">
            <DialogHeader>
              <DialogTitle>Change Status</DialogTitle>
              <DialogDescription className="text-lg text-gray-700">
                Are you sure you want to change the bill status?
              </DialogDescription>
            </DialogHeader>
            <Button
              type="submit"
              className="inline-block"
              onClick={() => changeBillStatus(orderId!)}
              disabled={changeBillPaidStatus.isPending}
            >
              Yes
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminOrders;
