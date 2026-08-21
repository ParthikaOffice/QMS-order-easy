"use client";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetOutlets } from "@/feature/admin/outlet/hooks/useGetOutlets";
import useRatings from "@/feature/rewiew/hooks/useGetRating";
import { client } from "@/rpc";
import type { reviewSchema } from "@/zodSchema/reviewSchema";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import {
  AlertCircle,
  ArrowUpDown,
  ChevronDown,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect, useParams, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { z } from "zod";
import useCartStore from "../cart/CartContext";
import LoadingScreen from "../loadingScreen/LoadingScreen";
import { RatingDisplay } from "../ReviewDialog/RatingDisplay";
import { ReviewDialog } from "../ReviewDialog/ReviewDialog";
import SearchBar from "../SearchBar/SearchBar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

const api = client.api.main.user.review.$get;
const api1 = client.api.main.user.review.$post;

interface HomeProps {
  franchiseId: string;
}
interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  fakePrice?: string;
  description?: string | null;
  outletId: string;
  outletName?: string;
  createdAt?: string;
  updatedAt?: string;
  quantity?: number;
}
interface CartItemQuantity {
  id: string;
  quantity: number;
}

const Home = ({ franchiseId }: HomeProps) => {
  const { data: unSortedOutlets } = useGetOutlets(franchiseId);
  const outlets = Array.isArray(unSortedOutlets)
    ? unSortedOutlets.slice().sort((a, b) => a.name.localeCompare(b.name))
    : [];
  const params = useParams();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { cart, updateQuantity, removeItem, addItem } = useCartStore();
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedOutletForReview, setSelectedOutletForReview] = useState<{
    id: string;
    name: string;
  } | null>(null);
  // const alreadyReviewed = useGetUserAlreadyReviewed(selectedOutletForReview?.id||"")
  const [outletRatings, setOutletRatings] = useState<
    Record<string, { rating: number; count: number }>
  >({});
  const [results, setResults] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState<"price" | "rating">("price");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [activeTab, setActiveTab] = useState<"all" | "outlets" | "menu">("all");
  const [itemQuantities, setItemQuantities] = useState<CartItemQuantity[]>([]);
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false);

  useEffect(() => {
    const showIsLoggedIn = localStorage.getItem("showIsLoggedIn");
    const isLoggedIn = searchParams.get("isLoggedIn");
    if (isLoggedIn === "true" && showIsLoggedIn !== "false") {
      localStorage.setItem("showIsLoggedIn", "false");
      toast.success("You are alre already logged in");
    }
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cartDropdownOpen) {
        const target = event.target as Node;
        const dropdown = document.getElementById("cart-dropdown");
        if (dropdown && !dropdown.contains(target)) {
          setCartDropdownOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [cartDropdownOpen]);

  const increaseQuantity = (menuItem: MenuItem) => {
    setItemQuantities((prev) => {
      const existingItem = prev.find((item) => item.id === menuItem.id);

      if (existingItem) {
        // Update cart in local storage with increased quantity
        const newQuantity = existingItem.quantity + 1;
        updateQuantity(menuItem.outletId, menuItem.id, newQuantity);
        return prev.map((item) =>
          item.id === menuItem.id ? { ...item, quantity: newQuantity } : item
        );
      } else {
        return [...prev, { id: menuItem.id, quantity: 1 }];
      }
    });
  };

  const decreaseQuantity = (menuItem: MenuItem) => {
    setItemQuantities((prev) => {
      const existingItem = prev.find((item) => item.id === menuItem.id);

      if (existingItem && existingItem.quantity > 1) {
        // Update cart in local storage with decreased quantity
        const newQuantity = existingItem.quantity - 1;
        updateQuantity(menuItem.outletId, menuItem.id, newQuantity);

        return prev.map((item) =>
          item.id === menuItem.id ? { ...item, quantity: newQuantity } : item
        );
      } else {
        // Remove item from cart in local storage
        if (menuItem.outletId && menuItem.id) {
          removeItem(menuItem.outletId, menuItem.id);
        }

        return prev.filter((item) => item.id !== menuItem.id);
      }
    });
  };
  const response = useRatings();
  useEffect(() => {
    // Fetch outlet ratings
    const fetchRatings = () => {
      try {
        const { data } = response;
        if (data) {
          setOutletRatings(data);
        }
      } catch (error) {
        console.error("Failed to fetch ratings:", error);
      }
    };

    if (response) {
      fetchRatings();
    }
  }, [response]);

  const handleAddToCart = (menuItem: MenuItem) => {
    const existingQuantity =
      itemQuantities.find((item) => item.id === menuItem.id)?.quantity || 1;

    addItem(menuItem.outletId, {
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: existingQuantity,
      image: menuItem.image,
    });

    // Add to quantities if not already there
    if (!itemQuantities.some((item) => item.id === menuItem.id)) {
      setItemQuantities((prev) => [...prev, { id: menuItem.id, quantity: 1 }]);
    }

    toast.success("Item added to cart", {
      description: `${menuItem.name} has been added to your cart`,
      action: {
        label: "View Cart",
        onClick: () => {
          return redirect(
            `/home/${params.franchiseId}/${menuItem.outletId}/menu/cart`
          );
        },
      },
    });
  };

  useEffect(() => {
    // Smooth scrolling
    document.documentElement.style.scrollBehavior = "smooth";

    // Hide scroll indicator after 5 seconds
    const timer = setTimeout(() => {
      setShowScrollIndicator(false);
    }, 5000);

    // Add a subtle particle effect
    const createParticles = () => {
      if (!containerRef.current) return;

      const particle = document.createElement("div");
      particle.className =
        "absolute rounded-full bg-primary/20 pointer-events-none";

      // Random size between 5px and 15px
      const size = Math.random() * 10 + 5;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;

      // Random position
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;

      // Add to container
      containerRef.current.appendChild(particle);

      // Animate and remove
      gsap.to(particle, {
        y: -100 - Math.random() * 100,
        x: (Math.random() - 0.5) * 50,
        opacity: 0,
        duration: 4 + Math.random() * 3,
        onComplete: () => {
          if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
          }
        },
      });
    };

    // Create particles at intervals
    const particleInterval = setInterval(createParticles, 500);

    return () => {
      document.documentElement.style.scrollBehavior = "auto";
      clearTimeout(timer);
      clearInterval(particleInterval);
    };
  }, []);

  // Handle scroll to content
  const scrollToContent = () => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollIndicator(false);
  };

  // Filtered outlets
  const filteredOutlets = Array.isArray(outlets)
    ? outlets.filter((outlet) =>
        outlet.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Staggered animation for cards
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const handleReviewSubmit = async (review: z.infer<typeof reviewSchema>) => {
    try {
      const response = await api1({ json: review });

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      // Refresh ratings after submission
      const res = await api();
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = (await res.json()) as
        | { outletId: string; rating: number; count: number }[]
        | { error: string };

      if ("error" in data) {
        console.error("Error fetching ratings:", data.error);
        return;
      }

      if (Array.isArray(data)) {
        const ratings = data.reduce<
          Record<string, { rating: number; count: number }>
        >((acc, item) => {
          acc[item.outletId] = {
            rating: item.rating,
            count: item.count,
          };
          return acc;
        }, {});
        setOutletRatings(ratings);
        // window.location.reload()
        toast.success("Rating successfully submited");
      }

      // Close the review dialog
      setReviewDialogOpen(false);
    } catch (error) {
      console.error("Error submitting review:", error);
      throw error;
    }
  };

  useEffect(() => {
    if (searchTerm.trim()) {
      // Set loading state
      setIsLoading(true);

      // Fetch menu items based on search term
      const fetchMenuItems = async () => {
        try {
          const response = await client.api.main.admin.outlet.search[
            ":franchiseId"
          ][":searchTerm"].$get({
            param: { franchiseId, searchTerm },
          });
          const data = await response.json();

          if ("outletMenuItems" in data) {
            const menuItems = data.outletMenuItems.map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (item: any): MenuItem => ({
                id: item.menu.id,
                name: item.menu.name,
                price: Number.parseFloat(item.menu.price),
                description: item.menu.description,
                image: item.menu.image,
                outletId: item.outlet.id,
                outletName: item.outlet.name,
                createdAt: item.menu.createdAt,
                updatedAt: item.menu.updatedAt,
                fakePrice: item.menu.fakePrice,
              })
            );
            setResults(menuItems);
          } else {
            console.log("Unexpected response structure:", data);
            setResults([]);
          }
        } catch (error) {
          console.error("Search failed:", error);
          setResults([]);
        } finally {
          setIsLoading(false);
        }
      };

      fetchMenuItems();
    } else {
      // Clear results when search term is empty
      setResults([]);
    }
  }, [searchTerm, franchiseId]);

  const toggleSort = (type: "price" | "rating") => {
    if (sortBy === type) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(type);
      setSortOrder("asc");
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === "price") {
      return sortOrder === "asc" ? a.price - b.price : b.price - a.price;
    } else {
      const ratingA = outletRatings[a.outletId]?.rating || 0;
      const ratingB = outletRatings[b.outletId]?.rating || 0;
      return sortOrder === "asc" ? ratingA - ratingB : ratingB - ratingA;
    }
  });

  const shouldShowOutlets = activeTab === "all" || activeTab === "outlets";
  const shouldShowMenuItems = activeTab === "all" || activeTab === "menu";

  const cartItemsCount = Object.values(cart).reduce(
    (total, outletItems) =>
      total +
      Object.values(outletItems).reduce((sum, item) => sum + item.quantity, 0),
    0
  );

  const cartOutlets = Object.entries(cart)
    .map(([outletId, items]) => {
      const outletName = Array.isArray(outlets)
        ? outlets.find((o) => o.id === outletId)?.name || "Unknown Outlet"
        : "Unknown Outlet";
      const itemCount = Object.values(items).reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      return { outletId, outletName, itemCount };
    })
    .filter((outlet) => outlet.itemCount > 0);

  return (
    <div ref={containerRef} className="relative min-h-screen overflow-hidden">
      {/* Parallax Background */}
      <motion.div className="absolute inset-0 bg-[url('/images/banner.jpg')] bg-fixed bg-cover bg-center" />

      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/40" />

      {/* Hero Section with Animated Text */}
      <motion.div className="relative h-[50vh] flex flex-col items-center justify-center text-center px-4">
        <motion.h1
          className="text-4xl md:text-6xl text-white font-bold mb-4 
             drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)]"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Discover Amazing Outlets
        </motion.h1>

        <motion.p
          className="text-xl text-white max-w-2xl mb-8 drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)] "
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Explore our curated collection of premium destinations
        </motion.p>

        {/* Admin Buttons */}
        <motion.div
          className="flex gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        />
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
                className="bg-card rounded-lg shadow-2xl max-w-md w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative aspect-video">
                  <Image
                    src={
                      selectedItem.image ||
                      "/placeholder.svg?height=400&width=600" ||
                      "/placeholder.svg"
                    }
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
                          (1 -
                            selectedItem.price /
                              Number.parseFloat(selectedItem.fakePrice)) *
                            100
                        )}
                        % OFF
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h2 className="text-2xl font-bold mb-1">
                    {selectedItem.name}
                  </h2>

                  <p className="text-muted-foreground mb-6">
                    {selectedItem.description ||
                      "A delicious menu item that's sure to satisfy your cravings. Made with the finest ingredients and prepared with care."}
                  </p>

                  <div className="flex items-center gap-3 mb-6">
                    {selectedItem.fakePrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        ₹{selectedItem.fakePrice}
                      </span>
                    )}
                    <span className="text-2xl font-bold text-primary">
                      ₹{selectedItem.price}
                    </span>
                  </div>

                  <div className="flex justify-end gap-2">
                    <div className="flex items-center gap-3 mr-auto">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          const existingItem = itemQuantities.find(
                            (item) => item.id === selectedItem.id
                          );
                          if (existingItem && existingItem.quantity > 1) {
                            decreaseQuantity(selectedItem);
                          }
                        }}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="text-lg font-medium">
                        {itemQuantities.find(
                          (item) => item.id === selectedItem?.id
                        )?.quantity || 1}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          increaseQuantity(selectedItem);
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedItem(null)}
                    >
                      Close
                    </Button>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(selectedItem);
                        setSelectedItem(null);
                      }}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scroll Indicator */}
        <AnimatePresence>
          {showScrollIndicator && (
            <motion.div
              className="absolute bottom-10 cursor-pointer"
              onClick={scrollToContent}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: [0, 10, 0] }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.3 },
                y: { repeat: Number.POSITIVE_INFINITY, duration: 1.5 },
              }}
            >
              <ChevronDown className="w-10 h-10 text-white/80" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Outlets Section */}
      <div
        ref={scrollRef}
        className="relative z-10 min-h-screen bg-gradient-to-b from-background/0 to-background pt-20"
      >
        <div className="container mx-auto px-4">
          {/* Search Bar with Animation */}
          <motion.div
            className="max-w-md mx-auto mb-6 flex justify-between items-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <SearchBar value={searchTerm} onChange={setSearchTerm} />

            <div className="flex items-center gap-2 ml-2">
              {cartItemsCount > 0 && (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 bg-white/80"
                  onClick={() => setCartDropdownOpen(!cartDropdownOpen)}
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span className="hidden sm:inline">View Cart</span>
                  <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary rounded-full">
                    {cartItemsCount}
                  </span>
                </Button>
              )}
            </div>
          </motion.div>
          {cartItemsCount > 0 && (
            <div className="relative">
              <motion.div
                className="max-w-md mx-auto mb-6"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* <Button
                  variant="outline"
                  className="w-64 flex items-center justify-between bg-white/90 shadow-md"
                  onClick={() => setCartDropdownOpen(!cartDropdownOpen)}
                >
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" />
                    <span>Your Cart ({cartItemsCount} items)</span>
                  </div>
                  </Button> */}

                <AnimatePresence>
                  {cartDropdownOpen && (
                    <motion.div
                      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.div
                        id="cart-dropdown"
                        className="absolute z-50 w-fit mt-1 bg-gradient-to-br from-[#0093E9] to-[#80D0C7] rounded-lg shadow-lg overflow-hidden"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="flex justify-end">
                          <Button
                            className="flex items-center justify-between bg-transparent hover:bg-transparent hover:text-black"
                            onClick={() =>
                              setCartDropdownOpen(!cartDropdownOpen)
                            }
                          >
                            <X
                              className={`h-4 transition-transform ${
                                cartDropdownOpen ? "rotate-180" : ""
                              }`}
                            />
                          </Button>
                        </div>
                        <div className="p-3">
                          <div className="grid items-center grid-cols-3 mb-2">
                            <span className="w-20 md:w-48 font-medium">
                              Name
                            </span>
                            <span className="w-20 md:w-4 md:ml-12 font-medium ">
                              Quantity
                            </span>
                            <span className="w-20 md:w-48 font-medium text-end">
                              Go to cart
                            </span>
                          </div>
                          {cartOutlets.map((outlet) => (
                            <div
                              key={outlet.outletId}
                              className="flex items-center justify-between py-2 border-t last:border-b-0"
                            >
                              <span className="w-20 md:w-52 font-medium">
                                {outlet.outletName || ""}
                              </span>
                              <span
                                className="w-30 md:w-52 text-muted-foreground
                               mx-2"
                              >
                                {outlet.itemCount} items
                              </span>
                              <Link
                                href={`/home/${franchiseId}/${outlet.outletId}/menu/cart`}
                              >
                                <Button
                                  size="sm"
                                  className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] hover:[bg-gradient-to-br from-[#80D0C7] to-[#0093E9]]"
                                  variant="outline"
                                >
                                  View Cart
                                </Button>
                              </Link>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          )}

          {searchTerm.trim() && (
            <div className="flex flex-col gap-4">
              <Tabs
                defaultValue="all"
                className="w-full"
                onValueChange={(value) =>
                  setActiveTab(value as "all" | "outlets" | "menu")
                }
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="outlets">Outlets</TabsTrigger>
                  <TabsTrigger value="menu">Menu Items</TabsTrigger>
                </TabsList>
              </Tabs>

              {results.length > 0 && shouldShowMenuItems && (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleSort("price")}
                    className="text-xs"
                  >
                    Price
                    <ArrowUpDown
                      className={`ml-1 h-3 w-3 ${
                        sortBy === "price"
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleSort("rating")}
                    className="text-xs"
                  >
                    Rating
                    <ArrowUpDown
                      className={`ml-1 h-3 w-3 ${
                        sortBy === "rating"
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Outlets Grid */}
          {isLoading ? (
            <div className="flex justify-center">
              <LoadingScreen />
            </div>
          ) : searchTerm.trim() ? (
            <div className="space-y-8">
              {/* Menu Items Results */}
              {shouldShowMenuItems && sortedResults.length > 0 && (
                <div>
                  {activeTab !== "all" && (
                    <h2 className="text-2xl font-bold mb-4">Menu Items</h2>
                  )}
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8 z-10"
                  >
                    {sortedResults.map((item) => (
                      <motion.div
                        key={`${item.outletId}-${item.id}`}
                        variants={itemVariants}
                        layoutId={`menu-item-${item.id}`}
                        onClick={() => setSelectedItem(item)}
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                        className="cursor-pointer flex items-center justify-center"
                      >
                        <Card className="h-full w-full bg-white/70 overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                          <div className="relative aspect-square overflow-hidden">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw ,100vh"
                              className="object-cover transition-transform duration-500 hover:scale-110 p-1 rounded-lg"
                            />
                            {item.fakePrice && (
                              <div className="absolute top-2 left-2">
                                <Badge className="bg-primary text-primary-foreground px-2 py-1">
                                  {Math.round(
                                    (1 -
                                      item.price /
                                        Number.parseFloat(item.fakePrice)) *
                                      100
                                  )}
                                  % OFF
                                </Badge>
                              </div>
                            )}
                          </div>

                          <CardHeader className="pb-2">
                            <CardTitle className="line-clamp-1">
                              {item.name}
                            </CardTitle>
                            <div className="text-sm text-muted-foreground">
                              {item.outletName || ""}
                            </div>
                          </CardHeader>

                          <CardContent className="pb-2">
                            <div className="flex flex-col gap-1">
                              {item.fakePrice && (
                                <span className="text-sm text-muted-foreground line-through">
                                  ₹{item.fakePrice}
                                </span>
                              )}
                              <span className="text-xl font-bold text-primary">
                                ₹{item.price}
                              </span>
                              <div className="flex items-center mt-1">
                                <RatingDisplay
                                  rating={
                                    outletRatings[item.outletId]?.rating || 0
                                  }
                                  size="sm"
                                  count={
                                    outletRatings[item.outletId]?.count || 0
                                  }
                                />
                              </div>
                            </div>
                          </CardContent>

                          <CardFooter>
                            {itemQuantities.find((q) => q.id === item.id) ? (
                              <div className="bg-white rounded-md flex items-center justify-between w-full">
                                <Button
                                  className="bg-transparent text-black hover:bg-blue-100"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    decreaseQuantity(item);
                                  }}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="flex items-center text-lg font-semibold">
                                  {itemQuantities.find((q) => q.id === item.id)
                                    ?.quantity || 0}
                                </span>
                                <Button
                                  className="bg-transparent text-black hover:bg-blue-100"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    increaseQuantity(item);
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <Button
                                className="w-full group"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  increaseQuantity(item);
                                  handleAddToCart(item);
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
                </div>
              )}

              {/* Outlets Results */}
              {shouldShowOutlets && filteredOutlets.length > 0 && (
                <div>
                  {activeTab !== "all" && (
                    <h2 className="text-2xl font-bold mb-4">Outlets</h2>
                  )}
                  <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                  >
                    {filteredOutlets.map((outlet, index) => (
                      <motion.div
                        key={outlet.id}
                        variants={itemVariants}
                        whileHover="hover"
                        whileTap="tap"
                        layoutId={`card-${outlet.id}`}
                        onClick={() => setSelectedCard(outlet.id)}
                      >
                        <Card className="h-full p-2 overflow-hidden bg-white/90 backdrop-blur-sm border-0 shadow-xl transition-all duration-300">
                          <div className="relative aspect-video overflow-hidden">
                            <Image
                              className="object-contain transition-transform duration-700 hover:scale-110"
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                              src={outlet.image || "/placeholder.svg"}
                              alt={outlet.name}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />

                            {/* Featured badge - randomly show on some cards */}
                            {index % 3 === 0 && (
                              <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                <Star className="w-3 h-3" /> Featured
                              </div>
                            )}
                          </div>

                          <CardHeader className="pb-2">
                            <CardTitle className="text-xl font-bold tracking-tight line-clamp-1">
                              {/^Shop \d+(-\d+)?:/i.test(outlet.name) ? (
                                <>
                                  <span className="text-blue-600">
                                    {
                                      outlet.name.match(
                                        /^Shop \d+(-\d+)?:/
                                      )?.[0]
                                    }
                                  </span>
                                  {outlet.name.replace(/^Shop \d+(-\d+)?:/, "")}
                                </>
                              ) : (
                                outlet.name
                              )}
                            </CardTitle>
                            <div className="flex items-center mt-1">
                              <RatingDisplay
                                rating={outletRatings[outlet.id]?.rating || 5}
                                size="sm"
                              />
                            </div>
                          </CardHeader>

                          <CardContent className="pb-2">
                            <p className="text-muted-foreground line-clamp-2 text-sm">
                              {outlet.description ||
                                "Explore this amazing outlet and discover what it has to offer."}
                            </p>
                          </CardContent>

                          <CardFooter className="pt-0">
                            <div className="flex gap-2 w-full">
                              <Link
                                href={`/home/${franchiseId}/${outlet.id}/menu`}
                                className="flex-1"
                              >
                                <Button
                                  variant="default"
                                  className="w-full group"
                                >
                                  <span>View Menu</span>
                                  <motion.span
                                    className="ml-2"
                                    animate={{ x: [0, 4, 0] }}
                                    transition={{
                                      repeat: Number.POSITIVE_INFINITY,
                                      duration: 1.5,
                                    }}
                                  >
                                    →
                                  </motion.span>
                                </Button>
                              </Link>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOutletForReview({
                                    id: outlet.id,
                                    name: outlet.name,
                                  });
                                  setReviewDialogOpen(true);
                                }}
                              >
                                <Star className="h-4 w-4" />
                                <span className="sr-only">
                                  Rate {outlet.name}
                                </span>
                              </Button>
                            </div>
                          </CardFooter>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              )}

              {/* No Results */}
              {shouldShowMenuItems &&
                results.length === 0 &&
                shouldShowOutlets &&
                filteredOutlets.length === 0 && (
                  <motion.div
                    className="flex flex-col items-center justify-center py-20"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold mb-2">
                      No Results Found
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      Try a different search term or category.
                    </p>
                    <Button
                      onClick={() => {
                        setSearchTerm("");
                      }}
                    >
                      Clear Search
                    </Button>
                  </motion.div>
                )}
            </div>
          ) : (
            // Show outlets when there's no search term
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {Array.isArray(outlets) &&
                outlets.map((outlet, index) => (
                  <motion.div
                    key={outlet.id}
                    variants={itemVariants}
                    whileHover="hover"
                    whileTap="tap"
                    layoutId={`card-${outlet.id}`}
                    onClick={() => setSelectedCard(outlet.id)}
                  >
                    <Card className="h-full p-2 overflow-hidden bg-white/90 backdrop-blur-sm border-0 shadow-xl transition-all duration-300">
                      <div className="relative aspect-video overflow-hidden">
                        <Image
                          className="object-contain transition-transform duration-700 hover:scale-110"
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          src={
                            outlet.image ||
                            "/placeholder.svg?height=300&width=400" ||
                            "/placeholder.svg"
                          }
                          alt={outlet.name}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />

                        {/* Featured badge - randomly show on some cards */}
                        {index % 3 === 0 && (
                          <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                            <Star className="w-3 h-3" /> Featured
                          </div>
                        )}
                      </div>

                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl font-bold tracking-tight line-clamp-1">
                        {/^Shop \d+(-\d+)?:/i.test(outlet.name) ? (
                                <>
                                  <span className="text-blue-600">
                                    {
                                      outlet.name.match(
                                        /^Shop \d+(-\d+)?:/
                                      )?.[0]
                                    }
                                  </span>
                                  {outlet.name.replace(/^Shop \d+(-\d+)?:/, "")}
                                </>
                              ) : (
                                outlet.name
                              )}
                        </CardTitle>
                        <div className="flex items-center mt-1">
                          <RatingDisplay
                            rating={outletRatings[outlet.id]?.rating || 0}
                            size="sm"
                          />
                        </div>
                      </CardHeader>

                      <CardContent className="pb-2">
                        <p className="text-muted-foreground line-clamp-2 text-sm">
                          {outlet.description ||
                            "Explore this amazing outlet and discover what it has to offer."}
                        </p>
                      </CardContent>

                      <CardFooter className="pt-0">
                        <div className="flex gap-2 w-full">
                          <Link
                            href={`/home/${franchiseId}/${outlet.id}/menu`}
                            className="flex-1"
                          >
                            <Button variant="default" className="w-full group">
                              <span>View Menu</span>
                              <motion.span
                                className="ml-2"
                                animate={{ x: [0, 4, 0] }}
                                transition={{
                                  repeat: Number.POSITIVE_INFINITY,
                                  duration: 1.5,
                                }}
                              >
                                →
                              </motion.span>
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOutletForReview({
                                id: outlet.id,
                                name: outlet.name,
                              });
                              setReviewDialogOpen(true);
                            }}
                          >
                            <Star className="h-4 w-4" />
                            <span className="sr-only">Rate {/^Shop \d+(-\d+)?:/i.test(outlet.name) ? (
                                <>
                                  <span className="text-blue-600">
                                    {
                                      outlet.name.match(
                                        /^Shop \d+(-\d+)?:/
                                      )?.[0]
                                    }
                                  </span>
                                  {outlet.name.replace(/^Shop \d+(-\d+)?:/, "")}
                                </>
                              ) : (
                                outlet.name
                              )}</span>
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
            </motion.div>
          )}
        </div>

        {/* Footer with subtle animation */}
        <motion.footer
          className="mt-20 py-8 text-center text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
        >
          <p>© {new Date().getFullYear()} IT Softlab. All rights reserved.</p>
        </motion.footer>
      </div>

      {/* Modal for card details */}
      <AnimatePresence>
        {selectedCard && outlets && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
          >
            <motion.div
              layoutId={`card-${selectedCard}`}
              className="bg-background rounded-lg shadow-2xl max-w-lg w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {Array.isArray(outlets) &&
                outlets.find((o) => o.id === selectedCard) && (
                  <>
                    <div className="relative aspect-video">
                      <Image
                        fill
                        sizes="(max-width: 768px) 100vw, 600px"
                        src={
                          outlets.find((o) => o.id === selectedCard)?.image ||
                          "/placeholder.svg?height=400&width=600" ||
                          "/placeholder.svg" ||
                          "/placeholder.svg"
                        }
                        alt={
                          outlets.find((o) => o.id === selectedCard)?.name || ""
                        }
                        className="object-contain"
                      />
                    </div>
                    <div className="p-6">
                      <h2 className="text-2xl font-bold mb-2">
                        {outlets.find((o) => o.id === selectedCard)?.name}
                      </h2>
                      <div className="flex items-center mb-2">
                        <RatingDisplay
                          rating={outletRatings[selectedCard]?.rating || 0}
                          size="md"
                        />
                      </div>
                      <p className="text-muted-foreground mb-4">
                        {
                          outlets.find((o) => o.id === selectedCard)
                            ?.description
                        }
                      </p>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setSelectedCard(null)}
                        >
                          Close
                        </Button>
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            const outlet = outlets.find(
                              (o) => o.id === selectedCard
                            );
                            if (outlet) {
                              setSelectedOutletForReview({
                                id: outlet.id,
                                name: outlet.name,
                              });
                              setReviewDialogOpen(true);
                            }
                          }}
                        >
                          <Star className="w-4 h-4 mr-2" />
                          Rate
                        </Button>
                        <Link
                          href={`/home/${franchiseId}/${selectedCard}/menu`}
                        >
                          <Button>View Menu</Button>
                        </Link>
                      </div>
                    </div>
                  </>
                )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Dialog */}
      {selectedOutletForReview && (
        <ReviewDialog
          outletId={selectedOutletForReview.id}
          open={reviewDialogOpen}
          onClose={() => setReviewDialogOpen(false)}
          onSubmit={handleReviewSubmit}
        />
      )}
    </div>
  );
};
export default Home;
