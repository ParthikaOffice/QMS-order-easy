"use client"
import { useEffect, useRef, useState } from "react"
import LoadingScreen from "@/components/loadingScreen/LoadingScreen"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useGetmenu } from "@/feature/admin/outlet/hooks/useGetMenu"
import { AlertCircle, ShoppingCart, ChevronDown, Filter, Star, Plus, Minus } from "lucide-react"
import Image from "next/image"
import useCartStore from "../cart/CartContext"
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion"
import Link from "next/link"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { toast } from "sonner"
import SearchBar from "../SearchBar/SearchBar"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { redirect, useParams } from "next/navigation"
import { useGetOutletName } from "@/feature/cart/hooks/useGetOutletName"

interface outletIdProps {
  outletId: string
}

const Menu = ({ outletId }: outletIdProps) => {
  const { data: menu, isLoading } = useGetmenu(outletId)
  const { data: outletData } = useGetOutletName(outletId);
  const { cart, updateQuantity, removeItem, addItem } = useCartStore();
  const params = useParams()
  // Replace this line:
  // const items = getItems()
  // With:
  const user = useCurrentUser()
  const [searchTerm, setSearchTerm] = useState("")
  const [cartAnimation, setCartAnimation] = useState(false)
  //const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortOption, setSortOption] = useState("default")
  interface MenuItem {
    id: string
    outletId: string
    name: string
    price: string
    image: string
    fakePrice?: string
    description?: string | null
  }

  // Add a new interface to track items in cart with quantity
  interface CartItemQuantity {
    id: string
    quantity: number
  }

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [showScrollIndicator, setShowScrollIndicator] = useState(true)
  const [itemQuantities, setItemQuantities] = useState<CartItemQuantity[]>([])

  const containerRef = useRef(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const role = user?.role === "RECEPTIONIST"

  // Get cart count for this outlet
  // interface CartItem {
  //   outletId: string
  // }

  const cartItems = cart[outletId] || []
  const cartCount = cartItems.length

  // Parallax effect
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })

  // const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"])
  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])

  useEffect(() => {
    // Hide scroll indicator after 5 seconds
    const timer = setTimeout(() => {
      setShowScrollIndicator(false)
    }, 5000)

    return () => {
      clearTimeout(timer)
    }
  }, [])

  // Initialize quantities from existing cart items
  useEffect(() => {
    // Get existing cart items for this outlet
    const cartItems = cart[outletId] || []

    // Create a map to count quantities by item id
    const quantityMap: Record<string, number> = {}

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    cartItems.forEach((item: any) => {
      quantityMap[item.id] = item.quantity
    })

    // Convert to array format for state
    const initialQuantities = Object.entries(quantityMap).map(([id, quantity]) => ({
      id,
      quantity,
    }))

    setItemQuantities(initialQuantities)
  }, [outletId, cart]) // Empty dependency array means this only runs once on mount

  // Handle scroll to menu
  const scrollToMenu = () => {
    menuRef.current?.scrollIntoView({ behavior: "smooth" })
    setShowScrollIndicator(false)
  }

  const handleAddToCart = (menuItem: MenuItem) => {
    // Check if item is already in cart quantities
    const existingItem = itemQuantities.find((item) => item.id === menuItem.id)

    if (!existingItem) {
      // If not in cart, add with quantity 1
      setItemQuantities((prev) => [...prev, { id: menuItem.id, quantity: 1 }])

      addItem(outletId, {
        id: menuItem.id,
        name: menuItem.name,
        price: Number.parseFloat(menuItem.price),
        quantity: 1,
        image: menuItem.image,
      })
    }

    // Trigger cart animation
    setCartAnimation(true)
    setTimeout(() => setCartAnimation(false), 1000)

    toast.success("Item added to cart", {
      description: `${menuItem.name} has been added to your cart`,
      action: {
        label: "View Cart",
        onClick: () => {
          return redirect(`/home/${params.franchiseId}/${outletId}/menu/cart`)
        },
      },
    })
  }

  // Add new functions to handle quantity changes
  const increaseQuantity = (menuItem: MenuItem) => {
    setItemQuantities((prev) => {
      const existingItem = prev.find((item) => item.id === menuItem.id)
  
      if (existingItem) {
        // Update cart in local storage with increased quantity
        const newQuantity = (existingItem.quantity + 1)
        updateQuantity(menuItem.outletId,menuItem.id,newQuantity)
        return prev.map((item) => 
          item.id === menuItem.id 
            ? { ...item, quantity: newQuantity } 
            : item
        )
      } else {  
        return [...prev, { id: menuItem.id, quantity: 1 }]
      }
    })
  }
  
  const decreaseQuantity = (menuItem: MenuItem) => {
    setItemQuantities((prev) => {
      const existingItem = prev.find((item) => item.id === menuItem.id)
  
      if (existingItem && existingItem.quantity > 1) {

        // Update cart in local storage with decreased quantity
        const newQuantity = existingItem.quantity - 1
        updateQuantity(menuItem.outletId,menuItem.id,newQuantity)
  
        return prev.map((item) => 
          item.id === menuItem.id 
            ? { ...item, quantity: newQuantity } 
            : item
        )
      } else {
        // Remove item from cart in local storage
        if (menuItem.outletId && menuItem.id) {
          removeItem(menuItem.outletId, menuItem.id)
        }
  
        return prev.filter((item) => item.id !== menuItem.id)
      }
    })
  }

  // // Extract categories from menu
  // const categories =
  //   menu && Array.isArray(menu) ? ["all", ...new Set(menu.map((item) => item.category || "uncategorized"))] : ["all"]

  // Filter and sort menu items
  const filteredMenu = Array.isArray(menu)
    ? menu
        .filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => {
          if (sortOption === "price-low") {
            return Number.parseFloat(a.price) - Number.parseFloat(b.price)
          } else if (sortOption === "price-high") {
            return Number.parseFloat(b.price) - Number.parseFloat(a.price)
          } else if (sortOption === "name") {
            return a.name.localeCompare(b.name)
          }
          return 0
        })
    : []

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 10,
      },
    },
  } as const

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <div
      ref={containerRef}
      className="relative bg-[url('/images/banner.jpg')]  bg-fixed bg-cover bg-center min-h-screen overflow-hidden"
    >
      {/* Parallax Background */}
      <motion.div
        className="absolute inset-0 backdrop-blur-sm"
        // style={{ y: backgroundY }} //makes bg-scrolable
      />

      <motion.div
        className="text-4xl mt-10 md:text-6xl font-bold mb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
      {/* Hero Section */}
      <motion.div
        className="relative h-[50vh] flex flex-col  items-center justify-center text-center px-4"
        style={{ opacity }}
      >
          {outletData && outletData[0]?.image && (
            <Image alt="image" src={outletData[0].image} width={300} height={300} />
          )}          
        <motion.h1
          className="text-4xl md:text-6xl font-bold mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Our Menu
        </motion.h1>

        <motion.p
          className="text-xl font-bold text-black max-w-2xl mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          >
          Discover our delicious selection of items prepared just for you
        </motion.p>

          </motion.div>
        {/* Scroll Indicator */}
        <AnimatePresence>
          {showScrollIndicator && (
            <motion.div
              className="absolute bottom-10 cursor-pointer"
              onClick={scrollToMenu}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: [0, 10, 0] }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.3 },
                y: { repeat: Number.POSITIVE_INFINITY, duration: 1.5 },
              }}
            >
              <ChevronDown className="w-10 h-10 text-primary/80" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Menu Section */}
      <div ref={menuRef} className="relative z-10 min-h-screen bg-transparent pt-8 pb-20">
        <div className="container mx-auto ">
          {/* Admin Link */}
          {role && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <Link href={`/admin/${params.franchiseId}/outlet/o/${outletId}`}>
                <Button variant="outline" className="gap-2">
                  <span>Admin Dashboard</span>
                </Button>
              </Link>
            </motion.div>
          )}

          {/* Search and Filter Bar */}
          <motion.div
            className="sticky top-0 z-20 pt-4 pb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="w-full flex justify-between gap-1 md:w-1/3">
                <SearchBar value={searchTerm} onChange={setSearchTerm} />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-10 rounded-full bg-white/80 gap-2">
                      <Filter className="h-4 w-4" />
                      <span>Sort</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setSortOption("default")}>Default</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortOption("price-low")}>Price: Low to High</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortOption("price-high")}>Price: High to Low</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortOption("name")}>Name</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Category Tabs */}
            {/* <Tabs defaultValue="all" value={selectedCategory} onValueChange={setSelectedCategory} className="mt-4">
              <TabsList className="w-full h-auto flex flex-wrap justify-start overflow-x-auto">
                {categories.map((category) => (
                  <TabsTrigger key={category} value={category} className="capitalize">
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs> */}
          </motion.div>

          {/* Menu Items Grid */}
          {filteredMenu.length === 0 ? (
            <motion.div
              className="flex flex-col items-center justify-center py-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Items Found</h3>
              <p className="text-muted-foreground mb-6">Try a different search term or category.</p>
              <Button
                onClick={() => {
                  setSearchTerm("")
                  //setSelectedCate                      
                  // gory("all")
                }}
              >
                Clear Search
              </Button>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              // initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8"
            >
              {filteredMenu.map((menuItem, index) => (
                <motion.div
                  key={menuItem.id}
                  variants={itemVariants}
                  layoutId={`menu-item-${menuItem.id}`}
                  onClick={() => setSelectedItem({ ...menuItem, outletId: menuItem.outletId || "" })}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className="cursor-pointer flex items-center justify-center"
                >
                  <Card className="h-full w-64 bg-white/70 overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className="relative aspect-square overflow-hidden">
                      <Image
                        src={menuItem.image || "/placeholder.svg?height=300&width=300"}
                        alt={menuItem.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 hover:scale-110 p-1 rounded-lg"
                      />

                      {/* Discount Badge */}
                      {menuItem.fakePrice && (
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-primary text-primary-foreground px-2 py-1">
                            {Math.round(
                              (1 - Number.parseFloat(menuItem.price) / Number.parseFloat(menuItem.fakePrice)) * 100,
                            )}
                            % OFF
                          </Badge>
                        </div>
                      )}

                      {/* Featured Badge - show on some items */}
                      {index % 5 === 0 && (
                        <div className="absolute top-2 right-2">
                          <Badge variant="outline" className="bg-background/80 px-2 py-1 flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>Popular</span>
                          </Badge>
                        </div>
                      )}
                    </div>

                    <CardHeader className="pb-2">
                      <CardTitle className="line-clamp-1">{menuItem.name}</CardTitle>
                    </CardHeader>

                    <CardContent className="pb-2">
                      <div className="flex flex-col gap-1">
                        {menuItem.fakePrice && (
                          <span className="text-sm text-muted-foreground line-through">₹{menuItem.fakePrice}</span>
                        )}
                        <span className="text-xl font-bold text-primary">₹{menuItem.price}</span>
                      </div>
                    </CardContent>

                    <CardFooter>
                      {itemQuantities.find((item) => item.id === menuItem.id) ? (
                        <div className="bg-white rounded-md flex items-center justify-between w-full">
                          <Button
                            className="bg-transparent text-black hover:bg-blue-100"
                            onClick={(e) => {
                              e.stopPropagation()
                              decreaseQuantity({ ...menuItem, outletId: menuItem.outletId || "" })
                            }}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="flex items-center text-lg font-semibold">
                            {itemQuantities.find((item) => item.id === menuItem.id)?.quantity || 0}
                          </span>
                          <Button
                            className="bg-transparent text-black hover:bg-blue-100"
                            onClick={(e) => {
                              e.stopPropagation()
                              increaseQuantity({ ...menuItem, outletId: menuItem.outletId || "" })
                            }}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          className="w-full group"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleAddToCart({ ...menuItem, outletId: menuItem.outletId || "" })
                          }}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4 group-hover:animate-bounce" />
                          Add to Cart
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              layoutId={`menu-item-${selectedItem.id}`}
              className="bg-card rounded-lg shadow-2xl max-w-md w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-video">
                <Image
                  src={selectedItem.image || "/placeholder.svg?height=400&width=600"}
                  alt={selectedItem.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  className="object-cover"
                />

                {/* Discount Badge */}
                {selectedItem.fakePrice && (
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1.5 text-sm">
                      {Math.round(
                        (1 - Number.parseFloat(selectedItem.price) / Number.parseFloat(selectedItem.fakePrice)) * 100,
                      )}
                      % OFF
                    </Badge>
                  </div>
                )}
              </div>

              <div className="p-6">
                <h2 className="text-2xl font-bold mb-1">{selectedItem.name}</h2>

                {/* {selectedItem.category && (
                  <Badge variant="outline" className="mb-4 capitalize">
                    {selectedItem.category}
                  </Badge>
                )} */}

                <p className="text-muted-foreground mb-6">
                  {selectedItem.description ||
                    "A delicious menu item that's sure to satisfy your cravings. Made with the finest ingredients and prepared with care."}
                </p>

                <div className="flex items-center gap-3 mb-6">
                  {selectedItem.fakePrice && (
                    <span className="text-sm text-muted-foreground line-through">₹{selectedItem.fakePrice}</span>
                  )}
                  <span className="text-2xl font-bold text-primary">₹{selectedItem.price}</span>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedItem(null)}>
                    Close
                  </Button>
                  {selectedItem && itemQuantities.find((item) => item.id === selectedItem.id) ? (
                    <div className="flex items-center gap-2">
                      <Button
                        className="bg-transparent text-black hover:bg-blue-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (selectedItem) decreaseQuantity(selectedItem)
                        }}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="flex items-center text-lg font-semibold w-8 text-center">
                        {(selectedItem && itemQuantities.find((item) => item.id === selectedItem.id)?.quantity) || 0}
                      </span>
                      <Button
                        className="bg-transparent text-black hover:bg-blue-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (selectedItem) increaseQuantity(selectedItem)
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (selectedItem) handleAddToCart(selectedItem)
                      }}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to Cart
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Cart Button */}
      {cartCount > 0 && (
        <motion.div
          className="fixed bottom-6 border-white right-6 z-30"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
        >
          <Link href={`/home/${params.franchiseId}/${outletId}/menu/cart`}>
                  <Button variant="outline" size="sm" className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] relative gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    {cartCount > 0 && (
                      <motion.span
                        className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center"
                        initial={{ scale: 0 }}
                        animate={{ scale: cartAnimation ? [1, 1.5, 1] : 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        {cartCount}
                      </motion.span>
                    )}
                  </Button>
                </Link>
        </motion.div>
      )}
    </div>
  )
}

export default Menu

