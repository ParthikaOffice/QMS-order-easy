"use client"
import { useState } from "react"
import { Calendar, ChevronDown, ChevronUp, Clock, Package, Search, Truck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useGetOrderHistory } from "@/feature/userOrder/hooks/orderHostory" // Import your hook
import { motion, AnimatePresence } from "framer-motion"
import { useParams } from "next/navigation"

export default function OrderHistory() {
  const params = useParams()
  const outletId = Array.isArray(params.outletId) ? params.outletId[0] : params.outletId || ""
  const { data: orderItems, isLoading, isError } = useGetOrderHistory(outletId)
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [statusFilter, setStatusFilter] = useState("all")
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [activeTab, setActiveTab] = useState("all")
  const [sortOrder, setSortOrder] = useState("newest")

  const toggleOrderExpand = (orderId: string) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null)
    } else {
      setExpandedOrder(orderId)
    }
  }

  // Function to format date from API
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  // Function to format price from API
  const formatPrice = (price: string) => {
    if (!price) return "₹0.00"
    return `₹${Number.parseFloat(price).toFixed(2)}`
  }

  // Map API status to display status
  const getDisplayStatus = (apiStatus: string) => {
    const statusMap = {
      PENDING: "Pending",
      PROCESSING: "Processing",
      COMPLETED: "Delivered",
      CANCELED: "Cancelled",
    }
    return statusMap[apiStatus as keyof typeof statusMap] || apiStatus
  }

  // Filter orders based on search and status
  interface Order {
    id: string
    status: string
    createdAt: string | null
    updatedAt?: string | null
    totalPrice: string
    outletId: string
  }

  const filteredOrders: Order[] = Array.isArray(orderItems)
    ? orderItems
        .filter((order: Order) => {
          const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase())
          const displayStatus = getDisplayStatus(order.status)
          const matchesStatus = statusFilter === "all" || displayStatus.toLowerCase() === statusFilter.toLowerCase()
          return matchesSearch && matchesStatus
        })
        .sort((a: Order, b: Order) => {
          // Sort by newest first
          if (sortOrder === "newest") {
            return new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime()
          }
          // Sort by oldest first
          if (sortOrder === "oldest") {
            return new Date(a.createdAt || "").getTime() - new Date(b.createdAt || "").getTime()
          }
          return 0
        })
    : []

  const pendingOrders = Array.isArray(orderItems) ? orderItems.filter((order: Order) => order.status === "PENDING") : []

  const processingOrders = Array.isArray(orderItems)
    ? orderItems.filter((order: Order) => order.status === "PROCESSING")
    : []

  const completedOrders = Array.isArray(orderItems)
    ? orderItems.filter((order: Order) => order.status === "COMPLETED")
    : []

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "shipped":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "processing":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "pending":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return <Package className="h-4 w-4 mr-1" />
      case "shipped":
        return <Truck className="h-4 w-4 mr-1" />
      case "processing":
        return <Clock className="h-4 w-4 mr-1" />
      case "pending":
        return <Clock className="h-4 w-4 mr-1" />
      default:
        return <Package className="h-4 w-4 mr-1" />
    }
  }

  // Generate timeline events based on order status and dates
  const generateTimeline = (order: Order) => {
    const timeline = []
    const displayStatus = getDisplayStatus(order.status)

    if (order.createdAt) {
      timeline.push({
        status: "Order Placed",
        date: formatDate(order.createdAt),
        time: new Date(order.createdAt).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })
    }

    if (displayStatus === "Processing" || displayStatus === "Shipped" || displayStatus === "Delivered") {
      timeline.push({
        status: "Processing",
        date: formatDate(order.updatedAt || order.createdAt || ""),
        time: new Date(order.updatedAt || order.createdAt || "").toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })
    }

    if (displayStatus === "Shipped" || displayStatus === "Delivered") {
      timeline.push({
        status: "Shipped",
        date: formatDate(order.updatedAt || order.createdAt || ""),
        time: new Date(order.updatedAt || order.createdAt || "").toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      })
    }

    if (displayStatus === "Delivered") {
      timeline.push({
        status: "Delivered",
        date: formatDate(order.updatedAt || order.createdAt || ""),
        time: new Date(order.updatedAt || order.createdAt || "").toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      })
    }

    return timeline
  }

  // Animation variants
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

  const fadeIn = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5 },
    },
  }

  // Render order card
  const renderOrderCard = (order: Order, index: number) => {
    const displayStatus = getDisplayStatus(order.status)
    return (
      <motion.div
        key={order.id}
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: index * 0.05 }}
        whileHover={{ scale: 1.02 }}
        className="w-full"
      >
        <Card
          className="overflow-hidden transition-all duration-200 hover:shadow-md border-l-4"
          style={{
            borderLeftColor:
              displayStatus.toLowerCase() === "delivered"
                ? "#10b981"
                : displayStatus.toLowerCase() === "processing"
                  ? "#f59e0b"
                  : displayStatus.toLowerCase() === "pending"
                    ? "#f97316"
                    : "#ef4444",
          }}
        >
          <CardContent className="p-0">
            <div className="p-4 cursor-pointer bg-blue-100" onClick={() => toggleOrderExpand(order.id)}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{order.id}</h3>
                    <Badge variant="outline" className={`${getStatusColor(displayStatus)} flex items-center`}>
                      {getStatusIcon(displayStatus)}
                      {displayStatus}
                    </Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground gap-2 mt-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatDate(order.createdAt || "")}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-medium">{formatPrice(order.totalPrice)}</div>
                    <div className="text-sm text-muted-foreground">Order #{order.id.slice(-5)}</div>
                  </div>
                  <motion.div whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                    <Button variant="ghost" size="icon" className="ml-2">
                      {expandedOrder === order.id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expandedOrder === order.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t overflow-hidden bg-muted/30"
                >
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                      >
                        <h4 className="font-medium mb-3">Order Details</h4>
                        <div className="space-y-3">
                          <div className="bg-background p-4 rounded-md">
                            <div className="grid grid-cols-2 gap-2">
                              <div className="text-sm text-muted-foreground">Order ID:</div>
                              <div className="text-sm font-medium">{order.id}</div>
                              <div className="text-sm text-muted-foreground">Status:</div>
                              <div className="text-sm font-medium">{displayStatus}</div>
                              <div className="text-sm text-muted-foreground">Date:</div>
                              <div className="text-sm font-medium">{formatDate(order.createdAt || "")}</div>
                              <div className="text-sm text-muted-foreground">Total:</div>
                              <div className="text-sm font-medium">{formatPrice(order.totalPrice)}</div>
                              <div className="text-sm text-muted-foreground">Outlet:</div>
                              <div className="text-sm font-medium">{order.outletId}</div>
                            </div>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        <h4 className="font-medium mb-3">Order Timeline</h4>
                        <div className="relative pl-6 border-l space-y-4">
                          {generateTimeline(order).map((event, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.3 + index * 0.1 }}
                              className="relative"
                            >
                              <motion.div
                                className="absolute -left-[25px] h-4 w-4 rounded-full bg-primary border-4 border-background"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                  delay: 0.3 + index * 0.1,
                                  type: "spring",
                                  stiffness: 300,
                                }}
                              ></motion.div>
                              <div className="mb-1 font-medium">{event.status}</div>
                              <div className="text-sm text-muted-foreground flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {event.date}
                                <span className="mx-1">•</span>
                                <Clock className="h-3.5 w-3.5" />
                                {event.time}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </div>

                    <motion.div
                      className="flex justify-end gap-2 mt-6"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      {displayStatus !== "Delivered" && displayStatus !== "Cancelled" && (
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                          {/* <Button variant="outline">Track Order</Button> */}
                        </motion.div>
                      )}
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}></motion.div>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  // Empty state component with animation
  const EmptyState = ({ message }: { message: string }) => (
    <motion.div
      className="text-center py-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
      >
        <Package className="h-8 w-8 text-muted-foreground" />
      </motion.div>
      <motion.h3
        className="text-lg font-medium"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        No orders found
      </motion.h3>
      <motion.p
        className="text-muted-foreground mt-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {message}
      </motion.p>
    </motion.div>
  )

  return (
    <div>
      <motion.div
        className="container mx-auto px-4 py-8 max-w-6xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col space-y-6 ">
          <motion.div className="flex flex-col space-y-2" variants={fadeIn} initial="hidden" animate="visible">
            <h1 className="text-3xl font-bold tracking-tight">Order History</h1>
            <p className="text-muted-foreground">View and track all your previous orders</p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <motion.div
                className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
              ></motion.div>
            </div>
          ) : isError ? (
            <motion.div
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <Package className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-lg font-medium">Failed to load orders</h3>
              <p className="text-muted-foreground mt-1">Please try again later</p>
            </motion.div>
          ) : (
            <Tabs defaultValue="all" className="w-full" onValueChange={(value) => setActiveTab(value)}>
              <motion.div
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"
                variants={fadeIn}
                initial="hidden"
                animate="visible"
              >
                <TabsList className="mb-2 sm:mb-0 bg-blue-100">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <TabsTrigger value="all">All Orders</TabsTrigger>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <TabsTrigger value="processing">Processing</TabsTrigger>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                  </motion.div>
                </TabsList>

                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <motion.div className="relative w-full sm:w-[250px]" whileHover={{ scale: 1.02 }}>
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search orders..."
                      className="pl-8 w-full bg-transparent border-black"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </motion.div>

                  {/* <div className="flex items-center gap-2 bg-transparent">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select value={statusFilter || ""} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[130px] bg-transparent border-black">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div> */}
                  <div className="flex items-center gap-2 bg-transparent">
                    <Select value={sortOrder} onValueChange={setSortOrder}>
                      <SelectTrigger className="w-[130px] bg-transparent border-black">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest First</SelectItem>
                        <SelectItem value="oldest">Oldest First</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </motion.div>

              <TabsContent value="all" className="mt-0">
                <AnimatePresence mode="wait">
                  {filteredOrders.length > 0 ? (
                    <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
                      {filteredOrders.map((order, index) => renderOrderCard(order, index))}
                    </motion.div>
                  ) : (
                    <EmptyState
                      message={
                        searchQuery || statusFilter !== "all"
                          ? "Try a different search term or filter"
                          : "You haven't placed any orders yet"
                      }
                    />
                  )}
                </AnimatePresence>
              </TabsContent>

              <TabsContent value="pending" className="mt-0">
                <AnimatePresence mode="wait">
                  {pendingOrders.length > 0 ? (
                    <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
                      {pendingOrders.map((order, index) => renderOrderCard(order, index))}
                    </motion.div>
                  ) : (
                    <EmptyState message="You don't have any pending orders" />
                  )}
                </AnimatePresence>
              </TabsContent>

              <TabsContent value="processing" className="mt-0">
                <AnimatePresence mode="wait">
                  {processingOrders.length > 0 ? (
                    <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
                      {processingOrders.map((order, index) => renderOrderCard(order, index))}
                    </motion.div>
                  ) : (
                    <EmptyState message="You don't have any orders in processing" />
                  )}
                </AnimatePresence>
              </TabsContent>

              <TabsContent value="completed" className="mt-0">
                <AnimatePresence mode="wait">
                  {completedOrders.length > 0 ? (
                    <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
                      {completedOrders.map((order, index) => renderOrderCard(order, index))}
                    </motion.div>
                  ) : (
                    <EmptyState message="You don't have any completed orders" />
                  )}
                </AnimatePresence>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </motion.div>
    </div>
  )
}

